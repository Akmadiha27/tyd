# Unaniverse CRM System ✅ COMPLETED

A comprehensive CRM system for Unaniverse that implements 4 customer plans (Mizaj, Discovery, Fertility, Premium) with OCR capabilities, per-user data management, and an admin dashboard with complete functionality.

## ✅ Implementation Status

**ALL TASKS COMPLETED** - The Unaniverse CRM system is fully functional with:

- ✅ **Database Schema**: Complete with all required tables and RLS policies
- ✅ **Authentication Flow**: Dual auth (email + Google) with admin redirect logic
- ✅ **Navbar Integration**: Admin dashboard button for admin users only
- ✅ **Mizaj Plan**: MCQ assessment form with results display and database integration
- ✅ **Discovery Plan**: Prescription upload with OCR processing and status tracking
- ✅ **Fertility Plan**: Daily progress tracking with admin feedback system
- ✅ **Premium Plan**: Enhanced tracking with medical reports and OCR analysis
- ✅ **Admin Dashboard**: Comprehensive user management and analytics
- ✅ **OCR Integration**: Pluggable service module with multiple provider support
- ✅ **User Dashboard**: Plan-specific features and progress visualization

## Features

### 🎯 Core Plans
- **Mizaj Assessment**: Personalized health assessment based on traditional Unani medicine
- **Discovery Plan**: Prescription uploads with OCR analysis
- **Fertility Plan**: Daily tracking and journey management
- **Premium Plan**: All-in-one solution with all features

### 🔐 Admin Features
- Admin dashboard accessible only to specified emails
- User management and analytics
- OCR job monitoring and retry functionality
- Assessment and journey oversight
- Real-time notifications

### 📊 User Features
- Personal dashboard with progress tracking
- Plan-specific interfaces
- Daily logging for fertility/premium plans
- Prescription OCR with status tracking
- Assessment history and results

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Supabase (PostgreSQL + Storage + Auth)
- **OCR**: Pluggable adapter system (Tesseract, Google Vision, OCR.space, AWS Textract)
- **File Storage**: Supabase Storage
- **Authentication**: Supabase Auth with admin role verification

## Database Schema

### Core Tables
- `profiles` - Enhanced user profiles with plan information
- `plans` - Available plans (mizaj, discovery, fertility, premium)
- `assessments` - Assessment submissions with answers
- `assessment_answers` - Individual question responses
- `prescriptions` - Uploaded prescription files
- `ocr_jobs` - OCR processing jobs with status tracking
- `journeys` - User journey tracking for fertility/premium plans
- `daily_logs` - Daily health metrics and notes
- `admin_emails` - Admin email management
- `audit_logs` - System activity logging

### Security
- Row Level Security (RLS) policies for data isolation
- Admin email verification for dashboard access
- File upload restrictions (10MB max, JPG/PNG/PDF only)

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file with the following variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Admin Configuration
VITE_ADMIN_EMAILS=admin@unaniverse.com,support@unaniverse.com,asadmohammed181105@gmail.com

# OCR Configuration
VITE_OCR_PROVIDER=tesseract
VITE_GOOGLE_VISION_API_KEY=your_google_vision_key
VITE_OCR_SPACE_API_KEY=your_ocr_space_key
VITE_AWS_REGION=your_aws_region
VITE_AWS_ACCESS_KEY_ID=your_aws_access_key
VITE_AWS_SECRET_ACCESS_KEY=your_aws_secret_key

# Optional: Webhook for notifications
VITE_WEBHOOK_URL=your_webhook_url
```

### 2. Database Setup

1. Run the database migrations in order:
   ```bash
   # Apply the CRM schema migration
   supabase db push
   ```

2. The migration will create all required tables, indexes, and RLS policies.

3. Default admin emails will be inserted automatically.

### 3. Supabase Functions

Deploy the Edge Functions:

```bash
# Deploy all functions
supabase functions deploy submit-assessment
supabase functions deploy upload-prescription
supabase functions deploy process-ocr
supabase functions deploy manage-journeys
supabase functions deploy admin-api
```

### 4. Storage Setup

Create a Supabase Storage bucket for prescriptions:

```sql
-- Create prescriptions bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('prescriptions', 'prescriptions', false);

-- Set up storage policies
CREATE POLICY "Users can upload prescriptions" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'prescriptions' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their prescriptions" ON storage.objects
FOR SELECT USING (bucket_id = 'prescriptions' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### 5. Install Dependencies

```bash
npm install
```

### 6. Run Development Server

```bash
npm run dev
```

## API Endpoints

### Assessment Management
- `POST /api/submit-assessment` - Submit assessment answers
- `GET /api/admin/assessments` - Get all assessments (admin only)

### Prescription Management
- `POST /api/upload-prescription` - Upload prescription file
- `GET /api/prescriptions` - Get user's prescriptions
- `POST /api/admin/ocr/retry/:jobId` - Retry OCR job (admin only)

### Journey Management
- `POST /api/journeys` - Start new journey
- `POST /api/journeys/:id/daily-log` - Submit daily log
- `GET /api/journeys` - Get user's journeys

### Admin API
- `GET /api/admin/dashboard` - Dashboard KPIs
- `GET /api/admin/users` - User management
- `GET /api/admin/user/:id` - User details
- `GET /api/admin/ocr` - OCR job management

## OCR Configuration

The system supports multiple OCR providers with automatic fallback:

### Tesseract (Self-hosted)
```env
VITE_OCR_PROVIDER=tesseract
```

### Google Vision API
```env
VITE_OCR_PROVIDER=google
VITE_GOOGLE_VISION_API_KEY=your_api_key
```

### OCR.space API
```env
VITE_OCR_PROVIDER=ocr_space
VITE_OCR_SPACE_API_KEY=your_api_key
```

### AWS Textract
```env
VITE_OCR_PROVIDER=aws
VITE_AWS_REGION=us-east-1
VITE_AWS_ACCESS_KEY_ID=your_access_key
VITE_AWS_SECRET_ACCESS_KEY=your_secret_key
```

## Admin Management

### Adding Admin Emails

1. **Via Environment Variable**:
   ```env
   VITE_ADMIN_EMAILS=admin@unaniverse.com,support@unaniverse.com,asadmohammed181105@gmail.com,newadmin@unaniverse.com
   ```

2. **Via Database**:
   ```sql
   INSERT INTO admin_emails (email, added_by, is_active) 
   VALUES ('newadmin@unaniverse.com', 'admin@unaniverse.com', true);
   ```

### Admin Dashboard Access

- Admin users are automatically redirected to `/admin/dashboard` on login
- Non-admin users cannot access admin routes (returns 403)
- Admin status is verified on every admin API call

## File Upload Restrictions

- **Max file size**: 10MB
- **Allowed formats**: JPG, JPEG, PNG, PDF
- **Storage**: Supabase Storage with user-specific folders
- **Security**: Files are private to each user

## Notification System

The system includes a comprehensive notification system:

- **Assessment submissions**: Notify admins of new assessments
- **Prescription uploads**: Alert admins of new uploads
- **Journey starts**: Notify when users start journeys
- **OCR completion**: Alert on OCR success/failure
- **System alerts**: General system notifications

## Testing

### Manual Testing Checklist

1. **Database Setup**
   - [ ] All tables created successfully
   - [ ] RLS policies working correctly
   - [ ] Admin emails inserted

2. **Authentication**
   - [ ] Admin users redirected to admin dashboard
   - [ ] Non-admin users cannot access admin routes
   - [ ] User authentication working

3. **Assessment Flow**
   - [ ] Users can submit Mizaj assessments
   - [ ] Answers saved to database
   - [ ] Admin can view assessments

4. **Prescription Upload**
   - [ ] File upload working
   - [ ] OCR job created
   - [ ] OCR processing completes
   - [ ] Results visible to user and admin

5. **Journey Management**
   - [ ] Users can start fertility/premium journeys
   - [ ] Daily logs can be submitted
   - [ ] Admin can view journey data

6. **Admin Dashboard**
   - [ ] KPIs displaying correctly
   - [ ] User management working
   - [ ] OCR job management functional
   - [ ] Search and filtering working

## Deployment

### Production Deployment

1. **Environment Setup**:
   - Set production environment variables
   - Configure production Supabase project
   - Set up production OCR API keys

2. **Database Migration**:
   ```bash
   supabase db push --project-ref your-production-project
   ```

3. **Function Deployment**:
   ```bash
   supabase functions deploy --project-ref your-production-project
   ```

4. **Build and Deploy**:
   ```bash
   npm run build
   # Deploy to your hosting platform
   ```

## Troubleshooting

### Common Issues

1. **Admin Access Denied**
   - Check admin emails in environment variables
   - Verify admin_emails table has correct entries
   - Ensure user is logged in

2. **OCR Jobs Not Processing**
   - Check OCR provider configuration
   - Verify API keys are correct
   - Check Supabase function logs

3. **File Upload Failures**
   - Verify file size is under 10MB
   - Check file format is supported
   - Ensure Supabase Storage is configured

4. **Database Connection Issues**
   - Verify Supabase URL and keys
   - Check RLS policies
   - Ensure migrations are applied

## Support

For issues or questions:
- Check the troubleshooting section
- Review Supabase logs
- Contact the development team

## License

This project is proprietary software for Unaniverse.