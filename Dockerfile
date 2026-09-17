# Use lightweight Python 3.12 base image
FROM python:3.12-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=5000 \
    FLASK_ENV=production

# Set working directory inside container
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency specifications
COPY requirements.txt .

# Install Python requirements
RUN pip install --no-cache-dir -r requirements.txt

# Copy dataset & project files
COPY smartcart_customers.csv .
COPY train_export_model.py .
COPY app.py .
COPY static/ ./static/

# Run ML model training to export saved pipeline binaries inside container
RUN python train_export_model.py

# Expose server port
EXPOSE 5000

# Production WSGI entry point
CMD ["python", "app.py", "--production"]
