terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# 1. Frontend Hosting: Amazon S3 + CloudFront
resource "aws_s3_bucket" "frontend" {
  bucket = "${var.project_name}-frontend"
}

resource "aws_s3_bucket" "media_assets" {
  bucket = "${var.project_name}-media-assets"
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket                  = aws_s3_bucket.frontend.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_cloudfront_origin_access_control" "frontend" {
  name                              = "${var.project_name}-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "frontend" {
  enabled             = true
  default_root_object = "index.html"

  origin {
    domain_name              = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id                = "s3-frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.frontend.id
  }

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id       = "s3-frontend"
    viewer_protocol_policy = "redirect-to-https"
    forwarded_values {
      query_string = false
      cookies { forward = "none" }
    }
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

# 2. Monitoring: CloudWatch Log Group & Alarms
resource "aws_cloudwatch_log_group" "api_logs" {
  name              = "/onecart/backend/api"
  retention_in_days = 14
}

resource "aws_cloudwatch_metric_alarm" "checkout_failures" {
  alarm_name          = "${var.project_name}-checkout-failures"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "CheckoutFailureCount"
  namespace           = "OneCart/Monitoring"
  period              = 60
  statistic           = "Sum"
  threshold           = 3
  alarm_description   = "Triggers when CheckoutFailureCount >= 3 in 1 minute"
}

resource "aws_cloudwatch_metric_alarm" "payment_failures" {
  alarm_name          = "${var.project_name}-payment-failures"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "PaymentFailureCount"
  namespace           = "OneCart/Monitoring"
  period              = 60
  statistic           = "Sum"
  threshold           = 2
  alarm_description   = "Triggers when PaymentFailureCount >= 2 in 1 minute"
}

resource "aws_cloudwatch_metric_alarm" "api_errors" {
  alarm_name          = "${var.project_name}-api-errors"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "ApiErrorCount"
  namespace           = "OneCart/Monitoring"
  period              = 60
  statistic           = "Sum"
  threshold           = 5
  alarm_description   = "Triggers when ApiErrorCount >= 5 in 1 minute"
}

resource "aws_cloudwatch_metric_alarm" "high_response_time" {
  alarm_name          = "${var.project_name}-high-latency"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "ResponseTime"
  namespace           = "OneCart/Monitoring"
  period              = 60
  statistic           = "Average"
  threshold           = 1000
  alarm_description   = "Triggers when average ResponseTime > 1000ms"
}

# 3. Database: Amazon RDS PostgreSQL
resource "aws_db_subnet_group" "postgres" {
  name       = "${var.project_name}-db-subnet"
  subnet_ids = var.subnet_ids
}

resource "aws_security_group" "rds_sg" {
  name   = "${var.project_name}-rds-sg"
  vpc_id = var.vpc_id

  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/8"]
  }
}

resource "aws_db_instance" "postgres" {
  identifier             = "onecart-postgres"
  engine                 = "postgres"
  engine_version         = "16.4"
  instance_class         = "db.t4g.micro"
  allocated_storage      = 20
  max_allocated_storage  = 100
  db_name                = "onecart"
  username               = var.db_username
  password               = var.db_password
  db_subnet_group_name   = aws_db_subnet_group.postgres.name
  vpc_security_group_ids = [aws_security_group.rds_sg.id]
  skip_final_snapshot    = true
}

# 4. Backend Compute: Amazon ECS Fargate Cluster
resource "aws_ecs_cluster" "main" {
  name = "onecart-cluster"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

