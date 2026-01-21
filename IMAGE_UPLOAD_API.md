# Image Upload API Documentation

## Overview
External image storage API hosted on Hostinger for uploading product images and other assets.

## API Details

**Base URL**: `https://floralwhite-squirrel-804049.hostingersite.com`

**Endpoint**: `/api/upload.php`

**Method**: `POST`

**Authentication**: API Key (Header-based)

## Request Format

### Headers
```
X-API-KEY: my-super-secret-key-123
Content-Type: multipart/form-data
```

### Body
- **Field Name**: `file`
- **Type**: File (multipart/form-data)
- **Supported Formats**: JPEG, PNG, JPG, GIF, WebP

## cURL Example

```bash
curl -X POST https://floralwhite-squirrel-804049.hostingersite.com/api/upload.php \
  -H "X-API-KEY: my-super-secret-key-123" \
  -F "file=@/path/to/your/image.jpeg"
```

## Response Format

### Success Response
```json
{
  "url": "https://floralwhite-squirrel-804049.hostingersite.com/assets/images/696922b8988ec_whatsapp_image_2026_01_02_at_3_44_56_pm.jpeg"
}
```

**Response Fields**:
- `url`: Full URL to the uploaded image (publicly accessible)

### Error Response
```json
{
  "error": "Error message description"
}
```

## Image Storage Path

**Pattern**: `/assets/images/{unique_id}_{sanitized_filename}.{extension}`

**Example**: `/assets/images/696922b8988ec_whatsapp_image_2026_01_02_at_3_44_56_pm.jpeg`

**Naming Convention**:
- Unique ID prefix (timestamp-based)
- Underscore separator
- Sanitized filename (lowercase, spaces to underscores)
- Original file extension

## Usage in Application

### 1. Product Image Upload
When creating/updating products, upload images first, then store the returned URL in the database.

```typescript
// Example flow
const uploadImage = async (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch('https://floralwhite-squirrel-804049.hostingersite.com/api/upload.php', {
    method: 'POST',
    headers: {
      'X-API-KEY': 'my-super-secret-key-123'
    },
    body: formData
  })
  
  const data = await response.json()
  return data.url // Store this in product_images table
}
```

### 2. Multiple Images Upload
For products with multiple images:

```typescript
const uploadMultipleImages = async (files: File[]) => {
  const uploadPromises = files.map(file => uploadImage(file))
  const urls = await Promise.all(uploadPromises)
  return urls
}
```

### 3. Database Integration
After uploading, insert into `product_images` table:

```sql
INSERT INTO product_images (product_id, image_url, is_primary, display_order)
VALUES 
  ('product-uuid', 'https://floralwhite-squirrel-804049.hostingersite.com/assets/images/...', true, 0),
  ('product-uuid', 'https://floralwhite-squirrel-804049.hostingersite.com/assets/images/...', false, 1);
```

## Security Considerations

### API Key Protection
- **Never expose** the API key in client-side code
- Store in environment variables: `NEXT_PUBLIC_IMAGE_UPLOAD_API_KEY`
- Use server-side API routes for uploads

### Recommended Implementation
Create a Next.js API route as a proxy:

```typescript
// app/api/upload-image/route.ts
export async function POST(request: NextRequest) {
  const formData = await request.formData()
  
  const response = await fetch('https://floralwhite-squirrel-804049.hostingersite.com/api/upload.php', {
    method: 'POST',
    headers: {
      'X-API-KEY': process.env.IMAGE_UPLOAD_API_KEY!
    },
    body: formData
  })
  
  return response
}
```

## File Size Limits

**Maximum File Size**: Check with hosting provider (typically 5-10MB)

**Recommended**:
- Compress images before upload
- Resize to appropriate dimensions (e.g., 1200x1200 for products)
- Use WebP format for better compression

## Best Practices

### 1. Image Optimization
- Compress images before upload (use libraries like `sharp` or `imagemin`)
- Maintain aspect ratios
- Generate thumbnails if needed

### 2. Error Handling
```typescript
try {
  const url = await uploadImage(file)
  // Store URL in database
} catch (error) {
  // Handle upload failure
  // Show user-friendly error message
  // Retry logic if needed
}
```

### 3. Validation
- Validate file type before upload
- Check file size limits
- Sanitize filenames
- Verify image dimensions

### 4. Fallback Strategy
- Have placeholder images ready
- Handle missing images gracefully
- Implement retry mechanism for failed uploads

## Testing

### Test Upload
```bash
# Test with a sample image
curl -X POST https://floralwhite-squirrel-804049.hostingersite.com/api/upload.php \
  -H "X-API-KEY: my-super-secret-key-123" \
  -F "file=@test-image.jpg"
```

### Verify Upload
- Check if returned URL is accessible
- Verify image displays correctly
- Test with different file formats
- Test with various file sizes

## Integration Checklist

- [ ] Create Next.js API proxy route
- [ ] Add API key to environment variables
- [ ] Implement file upload component
- [ ] Add image validation
- [ ] Handle upload errors
- [ ] Store URLs in database
- [ ] Test with multiple images
- [ ] Implement loading states
- [ ] Add progress indicators
- [ ] Test error scenarios

## Notes

- Images are publicly accessible once uploaded
- No built-in image deletion endpoint (manage manually if needed)
- Consider implementing CDN caching for better performance
- Monitor storage usage on Hostinger account
- Backup important images regularly

## Support

For API issues or questions:
- Check Hostinger hosting dashboard
- Verify API key is active
- Check server logs for errors
- Contact hosting support if needed
