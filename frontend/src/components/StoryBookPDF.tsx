import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image, Font, pdf, StyleSheet as PDFStyleSheet } from '@react-pdf/renderer';

Font.register({
  family: 'Playfair Display',
  src: 'https://fonts.gstatic.com/s/fonts/googleapis/v1/playfairdisplay/v30/nyMk6mj3-1font.woff2'
});

Font.register({
  family: 'Quicksand',
  src: 'https://fonts.gstatic.com/s/s/quicksand/v30/6xKtdSZaM9bVfFJfs7zF.woff2'
});

const genreColors: Record<string, string> = {
  fantasy: '#9333ea',    // purple
  'sci-fi': '#0891b2',   // cyan
  mystery: '#475569',    // slate gray
  adventure: '#ea580c',  // orange
  romance: '#ec4899',    // pink
  horror: '#991b1b',     // dark red
  general: '#6366f1',    // indigo
};

const styles = PDFStyleSheet.create({
  page: {
    paddingTop: 80,
    paddingBottom: 80,
    paddingHorizontal: 60,
    backgroundColor: '#fffdf7', // warm cream paper feel
  },
  headerBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    justifyContent: 'center',
    paddingLeft: 30,
  },
  sceneNumber: {
    color: 'white',
    fontSize: 22,
    fontFamily: 'Playfair Display',
    fontWeight: 'bold',
  },
  titlePage: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  title: {
    fontSize: 56,
    fontFamily: 'Playfair Display',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#1e293b',
  },
  author: {
    fontSize: 28,
    color: '#64748b',
    marginBottom: 40,
  },
  description: {
    fontSize: 20,
    textAlign: 'center',
    color: '#475569',
    maxLines: 8,
    lineHeight: 1.6,
  },
  sceneContainer: {
    flexGrow: 1,
  },
  image: {
    width: '100%',
    maxHeight: '55%',
    objectFit: 'contain',
    marginVertical: 20,
    borderRadius: 12,
  },
  textContainer: {
    marginTop: 20,
  },
  dropCap: {
    fontSize: 80,
    lineHeight: 0.9,
    fontFamily: 'Playfair Display',
    float: 'left',
    marginRight: 12,
    color: '#000000',
  },
  sceneText: {
    fontSize: 19,
    lineHeight: 1.8,
    textAlign: 'justify',
    fontFamily: 'Quicksand',
    color: '#1e293b',
  },
  pageNumber: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 12,
  },
});

interface Props {
  story: Story;
  user: { username: string };
}

export const StorybookPDF: React.FC<Props> = ({ story, user }) => {
  const color = genreColors[story.genre] || '#6366f1';

  return (
    <Document title={story.title} author={user.username}>
      {/* Cover / Title Page */}
      <Page size="A4" style={styles.page}>
        <View style={[styles.headerBar, { backgroundColor: color }]} />
        <View style={styles.titlePage}>
          <Text style={styles.title}>{story.title}</Text>
          <Text style={styles.author}>By {user.username}</Text>
          {story.description && <Text style={styles.description}>{story.description}</Text>}
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => pageNumber} fixed />
      </Page>

      {/* Scenes */}
      {(story.scenes || []).map((scene) => {
        const firstLetter = scene.text.trim().charAt(0);
        const restText = scene.text.trim().slice(1);

        return (
          <Page key={scene.sceneNumber} size="A4" style={styles.page}>
            <View style={[styles.headerBar, { backgroundColor: color }]}>
              <Text style={styles.sceneNumber}>Scene {scene.sceneNumber}</Text>
            </View>

            {scene.imageUrl && <Image src={scene.imageUrl} style={styles.image} /> }

            <View style={styles.textContainer}>
              <Text>
                <Text style={styles.dropCap}>{firstLetter}</Text>
                <Text style={styles.sceneText}>{restText}</Text>
              </Text>
            </View>

            <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} fixed />
          </Page>
        );
      })}

      {/* Fallback if no scenes (very old stories) */}
      {(!story.scenes || story.scenes.length === 0) && story.content && (
        <Page size="A4" style={styles.page}>
          <View style={[styles.headerBar, { backgroundColor: color }]}>
            <Text style={styles.sceneNumber}>The Full Story</Text>
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.sceneText}>{story.content}</Text>
          </View>
          <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} fixed />
        </Page>
      )}
    </Document>
  );
};