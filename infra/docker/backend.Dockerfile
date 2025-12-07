FROM python:3.12

WORKDIR /app/backend

COPY backend/requirements.txt ./

RUN pip install --upgrade pip && \
    pip install -r requirements.txt

COPY backend /app/backend

CMD ["uvicorn", "uvicorn_app:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

