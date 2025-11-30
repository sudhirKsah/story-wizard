import Export from '../models/Export.js';
import Story from '../models/Story.js';
import s3 from '../config/aws.js';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

export const exportStoryPDF = async (req, res, next) => {
  try {
    const { storyId } = req.params;

    const story = await Story.findById(storyId).populate('illustrations');

    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    if (story.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to export this story' });
    }

    // If configured, try to render the frontend public story page with Puppeteer for pixel-perfect PDF
    const usePuppeteer = process.env.USE_PUPPETEER === 'true' && process.env.FRONTEND_URL;

    if (usePuppeteer && story.isPublished && story.shareLink) {
      try {
        const puppeteer = await import('puppeteer');
        const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
        const page = await browser.newPage();
        const url = `${process.env.FRONTEND_URL.replace(/\/$/, '')}/stories/public/${story.shareLink}`;
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
        const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
        await browser.close();

        const s3Key = `exports/${req.user.id}/${storyId}_${Date.now()}.pdf`;

        const params = {
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: s3Key,
          Body: pdfBuffer,
          ContentType: 'application/pdf',
        };

        const uploadedFile = await s3.upload(params).promise();

        const exportRecord = await Export.create({
          storyId,
          userId: req.user.id,
          format: 'pdf',
          fileUrl: uploadedFile.Location,
          s3Key,
          fileSize: pdfBuffer.length,
          status: 'completed',
        });

        return res.status(201).json({ success: true, export: exportRecord });
      } catch (err) {
        console.error('Puppeteer export failed, falling back to pdf-lib:', err);
        // fall through to pdf-lib fallback
      }
    }

    // Fallback: enhanced pdf-lib rendering (improved typography and a simple drop-cap effect)
    const pdfDoc = await PDFDocument.create();
    const timesFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    const titlePage = pdfDoc.addPage([600, 800]);
    titlePage.drawText(story.title, {
      x: 50,
      y: 700,
      size: 34,
      font: timesBold,
      color: rgb(0, 0, 0),
    });

    titlePage.drawText(`By: ${story.userId.username || 'Anonymous'}`, {
      x: 50,
      y: 660,
      size: 12,
      font: timesFont,
      color: rgb(0.2, 0.2, 0.2),
    });

    if (story.description) {
      titlePage.drawText(story.description, {
        x: 50,
        y: 630,
        size: 12,
        font: timesFont,
        color: rgb(0.15, 0.15, 0.15),
        maxWidth: 500,
      });
    }

    if (story.scenes && story.scenes.length > 0) {
      for (const scene of story.scenes) {
        const contentPage = pdfDoc.addPage([600, 800]);

        contentPage.drawText(scene.title || `Scene ${scene.sceneNumber}`, {
          x: 50,
          y: 750,
          size: 20,
          font: timesBold,
          color: rgb(0, 0, 0),
        });

        if (scene.imageUrl) {
          try {
            const imageBytes = (await axios.get(scene.imageUrl, { responseType: 'arraybuffer' })).data;
            const img = await pdfDoc.embedPng(imageBytes).catch(() => pdfDoc.embedJpg(imageBytes));
            const imgDims = img.scaleToFit(480, 240);
            contentPage.drawImage(img, { x: 50, y: 470, width: imgDims.width, height: imgDims.height });
          } catch (e) {
            console.warn('Failed to embed image for scene', scene.sceneNumber, e.message || e);
          }
        }

        if (scene.text) {
          const text = scene.text;
          const firstLetter = text.trim().charAt(0);
          const restText = text.trim().slice(1).trim();

          // Drop cap
          contentPage.drawText(firstLetter, {
            x: 50,
            y: 430,
            size: 64,
            font: timesBold,
            color: rgb(0, 0, 0),
          });

          // main body (to the right of drop cap)
          contentPage.drawText(restText, {
            x: 120,
            y: 460,
            size: 12,
            font: timesFont,
            color: rgb(0.08, 0.08, 0.08),
            maxWidth: 430,
          });
        }
      }
    }

    const pdfBytes = await pdfDoc.save();

    const s3Key = `exports/${req.user.id}/${storyId}_${Date.now()}.pdf`;

    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: s3Key,
      Body: pdfBytes,
      ContentType: 'application/pdf',
    };

    const uploadedFile = await s3.upload(params).promise();

    const exportRecord = await Export.create({
      storyId,
      userId: req.user.id,
      format: 'pdf',
      fileUrl: uploadedFile.Location,
      s3Key,
      fileSize: pdfBytes.length,
      status: 'completed',
    });

    res.status(201).json({ success: true, export: exportRecord });
  } catch (error) {
    console.error('Error exporting story:', error);
    next(error);
  }
};

export const getExports = async (req, res, next) => {
  try {
    const exports = await Export.find({ userId: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, exports });
  } catch (error) {
    next(error);
  }
};

export const deleteExport = async (req, res, next) => {
  try {
    const { exportId } = req.params;

    const exportRecord = await Export.findById(exportId);

    if (!exportRecord) {
      return res.status(404).json({ message: 'Export not found' });
    }

    if (exportRecord.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this export' });
    }

    await s3
      .deleteObject({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: exportRecord.s3Key,
      })
      .promise();

    await Export.findByIdAndDelete(exportId);

    res.status(200).json({ success: true, message: 'Export deleted successfully' });
  } catch (error) {
    next(error);
  }
};
