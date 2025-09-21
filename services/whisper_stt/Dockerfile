FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt ./
RUN apt-get update && apt-get install -y gcc libsndfile1 && pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5200
CMD ["python","app.py"]
