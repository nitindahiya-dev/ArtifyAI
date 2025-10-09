# backend/app/api/v1/endpoints/infer.py
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from app.services import inference_service, ipfs_service, signer_service, db_service
from app.schemas.pydantic_models import InferenceResponse, AIReport
from pydantic import BaseModel
from web3 import Web3

import traceback

router = APIRouter()

class InferenceRequest(BaseModel):
    wallet_address: str

@router.post("/", response_model=InferenceResponse)
async def infer_endpoint(file: UploadFile = File(...), wallet_address: str = None):
    try:
        contents = await file.read()
        # 1. Run inference
        report: AIReport = inference_service.run_inference(contents)
        
        # Ensure score is 0-100
        report.score = min(max(int(report.score), 0), 100)
        # Optionally set prediction based on score
        report.prediction = "authentic" if report.score >= 80 else "not_authentic"

        # 2. Validate wallet address
        if not wallet_address or not Web3.is_address(wallet_address):
            raise HTTPException(status_code=400, detail="Invalid or missing wallet_address")

        # 3. Sign the report
        sig = signer_service.sign_report(report, wallet_address)
        report.signature = sig

        # 4. Upload image + report.json to IPFS (web3.storage)
        cid = ipfs_service.upload_image_and_report(contents, file.filename, report)

        # 5. Store in DB (non-blocking)
        try:
            db_service.create_art_record(cid=cid, uploader=wallet_address, report=report.dict())
        except Exception as e:
            print("DB store failed:", e)

        return JSONResponse({"cid": cid, "report": report.dict()})
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))