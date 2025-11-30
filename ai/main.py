import base64
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient
from PIL import Image
import io
import boto3
import uuid
import logging
import json
import requests

load_dotenv()
logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Story Wizard")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static for local images
app.mount("/static", StaticFiles(directory="static"), name="static")

# Hugging Face Client
HF_TOKEN = os.getenv("HF_TOKEN")
if not HF_TOKEN:
    raise ValueError("Set HF_TOKEN in .env")

client = InferenceClient(token=HF_TOKEN)

# S3 Setup (your original from first message)
s3_client = boto3.client(
    "s3",
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
    region_name=os.getenv("AWS_REGION"),
)
AWS_BUCKET_NAME = os.getenv("AWS_BUCKET_NAME")

# Pydantic Models
class TextGenerationRequest(BaseModel):
    prompt: str
    genre: Optional[str] = "fantasy"
    ageGroup: Optional[str] = "all-ages"

class ImageGenerationRequest(BaseModel):
    prompt: str
    style: Optional[str] = "vibrant digital illustration"
    num_scenes: Optional[int] = 1

class ImageEditRequest(BaseModel):
    imageUrl: Optional[str] = None
    prompt: str
    style: Optional[str] = "vibrant digital illustration"

class TextGenerationResponse(BaseModel):
    text: str
    scenes: List[dict]

class ImageGenerationResponse(BaseModel):
    imageUrl: str
    s3Key: str

# Helper: Upload to S3 or Local (fixed ACL error - no ACL param)
def upload_to_s3_or_local(image_bytes: bytes, content_type: str = "image/png") -> tuple[str, str]:
    key = f"illustrations/{uuid.uuid4()}.png"
    if s3_client and AWS_BUCKET_NAME:
        s3_client.put_object(
            Bucket=AWS_BUCKET_NAME,
            Key=key,
            Body=image_bytes,
            ContentType=content_type,
            # Removed ACL="public-read" to fix AccessControlListNotSupported
        )
        url = f"https://{AWS_BUCKET_NAME}.s3.amazonaws.com/{key}"
    else:
        os.makedirs("static", exist_ok=True)
        local_path = f"static/{key}"
        with open(local_path, "wb") as f:
            f.write(image_bytes)
        url = f"http://localhost:8000/static/{key}"
    return url, key

# @app.post("/generate_text", response_model=TextGenerationResponse)
# async def generate_text(request: TextGenerationRequest):
#     try:
#         model_id = "bigscience/bloom-560m"  # Free, supports text-generation on HF
        
#         enhanced_prompt = f"""You are a storyteller. Write a {request.genre} story for {request.ageGroup} about: {request.prompt}

# Full story (800-1200 words) in exactly 5 scenes. End with a twist.

# JSON only:
# {{
#   "story": "Complete story text...",
#   "scenes": [
#     {{"sceneNumber": 1, "text": "Scene 1 text + dialogue...", "imagePrompt": "Illustration prompt for scene 1"}},
#     {{"sceneNumber": 2, "text": "Scene 2...", "imagePrompt": "Illustration prompt..."}}
#   ]
# }}"""

#         response = client.text_generation(
#             enhanced_prompt,
#             model=model_id,
#             max_new_tokens=2000,
#             temperature=0.8,
#             do_sample=True,
#             return_full_text=False,
#         )

#         raw_text = response.strip("```json").strip("```").strip()
#         data = json.loads(raw_text)

#         scenes = []
#         for i, scene in enumerate(data.get("scenes", [])):
#             scenes.append({
#                 "sceneNumber": scene.get("sceneNumber") or i + 1,
#                 "text": scene.get("text") or scene.get("content") or "",
#                 "imagePrompt": scene.get("imagePrompt") or f"Vibrant illustration: {request.prompt} - scene {i+1}"
#             })

#         return TextGenerationResponse(
#             text=data.get("story", raw_text),
#             scenes=scenes
#         )

#     except json.JSONDecodeError:
#         # Fallback: Split into 5 scenes
#         paragraphs = [p.strip() for p in response.split('\n\n') if p.strip()]
#         num_scenes = 5
#         chunk_size = max(1, len(paragraphs) // num_scenes)
#         scenes = []
#         for i in range(num_scenes):
#             start = i * chunk_size
#             end = start + chunk_size if i < num_scenes - 1 else len(paragraphs)
#             scene_text = ' '.join(paragraphs[start:end])
#             scenes.append({
#                 "sceneNumber": i + 1,
#                 "text": scene_text,
#                 "imagePrompt": f"Illustration: {request.prompt} scene {i+1}, {request.genre} style"
#             })
#         return TextGenerationResponse(text=response, scenes=scenes)
    
#     except Exception as e:
#         logging.error(f"Llama error: {e}")
#         raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate_text")
async def generate_text(req: TextGenerationRequest):
    magic = f"""Write a beautiful story about: {req.prompt}
Genre: {req.genre} | Age: {req.ageGroup}
Give me exactly 5 scenes, each with a short image prompt. Keep in mind that the story should be a bit long about 5 pages. The scene text should also be a bit long.
Return ONLY valid JSON:
{{"story":"...", "scenes":[{{"sceneNumber":1, "text":"...", "imagePrompt":"..."}}, ...]}}"""

    # These endpoints ALWAYS return text
    text_endpoints = [
        "https://text.pollinations.ai/" + magic.replace(" ", "%20"),
        "https://api.yeschat.ai/v1/chat/completions",  # free
    ]

    for url in text_endpoints:
        try:
            if "yeschat" in url:
                payload = {"model":"gpt-4o-mini","messages":[{"role":"user","content":magic}]}
                r = requests.post(url, json=payload, timeout=60)
                text = r.json()["choices"][0]["message"]["content"]
            else:
                r = requests.get(url, timeout=60)
                text = r.text

            # Clean code blocks
            clean = text.strip().removeprefix("```json").removesuffix("```").strip()
            data = json.loads(clean)

            # Normalise for your frontend
            scenes = []
            for i, s in enumerate(data.get("scenes", [])):
                scenes.append({
                    "sceneNumber": s.get("sceneNumber") or i+1,
                    "text": s.get("text") or s.get("content") or "",
                    "imagePrompt": s.get("imagePrompt") or f"Beautiful illustration of {req.prompt}, scene {i+1}"
                })

            return {"text": data.get("story", clean), "scenes": scenes}
        except:
            continue

    raise HTTPException(500, "Story engines napping – try again!")

# Image Generation (removed genre reference)
@app.post("/generate_image", response_model=ImageGenerationResponse)
async def generate_image(request: ImageGenerationRequest):
    try:
        enhanced_prompt = f"A {request.style}, detailed illustration of: {request.prompt}."

        image = client.text_to_image(
            prompt=enhanced_prompt,
            model="black-forest-labs/FLUX.1-schnell",
            num_inference_steps=4,
            guidance_scale=0.0,
            height=1024,
            width=1024,
        )

        img_bytes = io.BytesIO()
        image.save(img_bytes, format="PNG")
        img_bytes = img_bytes.getvalue()

        url, key = upload_to_s3_or_local(img_bytes)
        return ImageGenerationResponse(imageUrl=url, s3Key=key)

    except Exception as e:
        logging.error(f"Image gen error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Batch Images
@app.post("/generate_batch_images")
async def generate_batch_images(request: ImageGenerationRequest):
    try:
        results = []
        for i in range(request.num_scenes):
            scene_prompt = f"Scene {i+1}: {request.prompt}"
            img_resp = await generate_image(ImageGenerationRequest(prompt=scene_prompt, style=request.style))
            results.append({
                "sceneNumber": i + 1,
                "imageUrl": img_resp.imageUrl,
                "s3Key": img_resp.s3Key
            })
        return {"images": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Image Edit (unchanged)
def download_image(url: str) -> bytes:
    if s3_client and url.startswith(f"https://{AWS_BUCKET_NAME}.s3.amazonaws.com/"):
        key = url.split(f"https://{AWS_BUCKET_NAME}.s3.amazonaws.com/")[-1]
        obj = s3_client.get_object(Bucket=AWS_BUCKET_NAME, Key=key)
        return obj["Body"].read()
    else:
        import requests
        r = requests.get(url)
        r.raise_for_status()
        return r.content

# @app.post("/edit_image", response_model=ImageGenerationResponse)
# async def edit_image(request: ImageEditRequest):
#     try:
#         base_image_bytes = None
#         if request.imageUrl:
#             base_image_bytes = download_image(request.imageUrl)

#         enhanced_prompt = f"Edit: {request.prompt}. Style: {request.style}."

#         model_id = "runwayml/stable-diffusion-inpainting"
#         if base_image_bytes:
#             pil_img = Image.open(io.BytesIO(base_image_bytes)).convert("RGB")
#             edited_image = client.image_to_image(
#                 prompt=enhanced_prompt,
#                 image=pil_img,
#                 model=model_id,
#                 strength=0.75,
#                 num_inference_steps=20,
#             )
#         else:
#             edited_image = client.text_to_image(
#                 prompt=enhanced_prompt,
#                 model="black-forest-labs/FLUX.1-schnell",
#             )

#         img_bytes = io.BytesIO()
#         edited_image.save(img_bytes, format="PNG")
#         img_bytes = img_bytes.getvalue()

#         url, key = upload_to_s3_or_local(img_bytes)
#         return ImageGenerationResponse(imageUrl=url, s3Key=key)

#     except Exception as e:
#         logging.error(f"Edit error: {e}")
#         raise HTTPException(status_code=500, detail=str(e))



def wavespeed_edit(image_bytes, prompt):
    url = "https://router.huggingface.co/wavespeed/api/v3/wavespeed-ai/qwen-image/edit-plus-lora"
    payload = {
        "model": "qwen-image/edit-plus-lora",
        "prompt": prompt,
        "images": [base64.b64encode(image_bytes).decode()],
        "output_format": "png",
        "seed": -1,
        "enable_sync_mode": True
    }

    headers = {
        "Authorization": f"Bearer {os.getenv('HF_TOKEN')}"
    }

    res = requests.post(url, json=payload, headers=headers)
    res.raise_for_status()
    return res.json()


@app.post("/edit_image", response_model=ImageGenerationResponse)
async def edit_image(request: ImageEditRequest):
    try:
        client = InferenceClient(provider="wavespeed", api_key=os.getenv("HF_TOKEN"))

        enhanced_prompt = f"Edit: {request.prompt}. Style: {request.style}."
        model_id = "dx8152/Qwen-Edit-2509-Multiple-angles"

        # Download the image bytes
        img_bytes = download_image(request.imageUrl)
        resp = wavespeed_edit(img_bytes, enhanced_prompt)

        print('response', resp)
        img_base = resp["data"]["outputs"][0]
        # img_bytes = base64.b64decode(img_base64)
        if "base64" in img_base:
            img_data = base64.b64decode(img_base["base64"])
            url, key = upload_to_s3_or_local(img_data, content_type="image/png")
            return ImageGenerationResponse(imageUrl=url, s3Key=key)
        elif "url" in img_base:
            return ImageGenerationResponse(imageUrl=img_base["url"], s3Key=None)
        else:
            raise HTTPException(status_code=500, detail="Unknown output format from WaveSpeed")

    except Exception as e:
        logging.error(f"Edit error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)