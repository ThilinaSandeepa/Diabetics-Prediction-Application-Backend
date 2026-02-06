## History Management API Documentation

### Overview

This document describes all the history management endpoints available in the diabetes backend system. All history endpoints require JWT authentication via the `Authorization` header.

---

### Base URL

```
http://localhost:5000/api/history
```

### Authentication

All endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

The `doctor_id` is automatically extracted from the JWT token payload for:

- Adding new history records
- Updating history records (authorization check)
- Deleting history records (authorization check)

---

### Endpoints

#### 1. **Add New History Record**

**Endpoint:** `POST /add`

**Description:** Create a new history record for a patient. The `doctor_id` is automatically extracted from the JWT token.

**Headers:**

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "patient_id": "uuid",
  "probability": 0.85,
  "hdl_cholesterol": 45.5,
  "ldl_cholesterol": 120.3,
  "bmi": 28.5,
  "age": 45,
  "diet_score": 7.5,
  "smoking_status": "Non-smoker",
  "prediction_value": 0.85,
  "heart_rate": 72,
  "doctor_note": "Patient is doing well"
}
```

**Required Fields:**

- `patient_id` (string) - UUID of the patient

**Optional Fields:**

- `probability` (decimal) - Diabetes probability score
- `hdl_cholesterol` (decimal) - HDL cholesterol level
- `ldl_cholesterol` (decimal) - LDL cholesterol level
- `bmi` (decimal) - Body Mass Index
- `age` (integer) - Patient's age at the time
- `diet_score` (decimal) - Diet quality score
- `smoking_status` (enum) - Must be "Non-smoker", "Former smoker", or "Current smoker"
- `prediction_value` (decimal) - Prediction value
- `heart_rate` (integer) - Heart rate in bpm
- `doctor_note` (text) - Doctor's notes about the patient

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "patient_id": "uuid",
    "doctor_id": "uuid",
    "date": "2026-01-02T10:30:00.000Z",
    "probability": 0.85,
    "hdl_cholesterol": "45.50",
    "ldl_cholesterol": "120.30",
    "bmi": "28.50",
    "age": 45,
    "diet_score": "7.50",
    "smoking_status": "Non-smoker",
    "prediction_value": "0.85",
    "heart_rate": 72,
    "doctor_note": "Patient is doing well",
    "is_deleted": false,
    "createdAt": "2026-01-02T10:30:00.000Z",
    "updatedAt": "2026-01-02T10:30:00.000Z"
  },
  "message": "History record added successfully"
}
```

**Error Responses:**

- **400** - Missing required fields
- **401** - Unauthorized (no token or invalid token, doctor ID not found in token)
- **404** - Patient not found
- **500** - Server error

---

#### 2. **Update History Doctor Note**

**Endpoint:** `PUT /update/:id`

**Description:** Update the doctor_note of a history record. Only the doctor who created the history record can update it.

**Headers:**

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**URL Parameters:**

- `id` (string) - History record UUID

**Request Body:**

```json
{
  "doctor_note": "Updated doctor notes - patient shows improvement"
}
```

**Authorization Check:**

- The `doctor_id` from JWT token must match the `doctor_id` of the history record
- If doctor IDs don't match, request is rejected with 403 Forbidden

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "patient_id": "uuid",
    "doctor_id": "uuid",
    "date": "2026-01-02T10:30:00.000Z",
    "probability": 0.85,
    "hdl_cholesterol": "45.50",
    "ldl_cholesterol": "120.30",
    "bmi": "28.50",
    "age": 45,
    "diet_score": "7.50",
    "smoking_status": "Non-smoker",
    "prediction_value": "0.85",
    "heart_rate": 72,
    "doctor_note": "Updated doctor notes - patient shows improvement",
    "is_deleted": false,
    "createdAt": "2026-01-02T10:30:00.000Z",
    "updatedAt": "2026-01-02T10:35:00.000Z"
  },
  "message": "History record updated successfully"
}
```

**Error Responses:**

- **401** - Unauthorized (no token or invalid token)
- **403** - Forbidden (doctor_id doesn't match the record creator)
- **404** - History record not found
- **500** - Server error

---

#### 3. **Delete History Record (Soft Delete)**

**Endpoint:** `DELETE /delete/:id`

**Description:** Soft delete a history record (set `is_deleted = true`). Only the doctor who created the history record can delete it.

**Headers:**

```
Authorization: Bearer <jwt_token>
```

**URL Parameters:**

- `id` (string) - History record UUID

**Authorization Check:**

- The `doctor_id` from JWT token must match the `doctor_id` of the history record
- If doctor IDs don't match, request is rejected with 403 Forbidden
- Note: Soft delete only - data is preserved with `is_deleted = true` flag

**Success Response (200):**

```json
{
  "success": true,
  "message": "History record deleted successfully"
}
```

**Error Responses:**

- **401** - Unauthorized (no token or invalid token)
- **403** - Forbidden (doctor_id doesn't match the record creator)
- **404** - History record not found
- **500** - Server error

---

#### 4. **Get Latest 5 Prediction Records (for current doctor)**

Endpoint: GET /latest
Description:
Returns the most recent 5 prediction/history records created by the currently authenticated doctor.
Each record includes complete patient details (through patient relation) and is sorted from newest to oldest.
Headers:
textAuthorization: Bearer <jwt_token>
URL Parameters: None
Query Parameters: None (fixed to latest 5)
Success Response (200):
JSON{
"success": true,
"data": [
{
"id": "550e8400-e29b-41d4-a716-446655440000",
"patient_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
"doctor_id": "123e4567-e89b-12d3-a456-426614174000",
"date": "2026-01-10T14:35:22.000Z",
"probability": "87.50",
"hdl_cholesterol": "42.30",
"ldl_cholesterol": "138.70",
"bmi": "29.80",
"age": 52,
"diet_score": "6.20",
"smoking_status": "Former smoker",
"prediction_value": "1.00",
"heart_rate": 88,
"doctor_note": "Recommend strict diet control and follow-up in 2 weeks",
"is_deleted": false,
"createdAt": "2026-01-10T14:35:22.000Z",
"updatedAt": "2026-01-10T14:35:22.000Z",
"Patient": {
"id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
"full_name": "Ranil Perera",
"profile_image": "https://storage.../patient-456.jpg",
"nic": "198512345678",
"joining_date": "2025-11-15T09:20:00.000Z",
"age": 52,
"gender": "Male",
"is_deleted": false
}
},
// ... up to 5 most recent records
]
}
Error Responses:

401 Unauthorized – Missing or invalid token
500 Internal Server Error

Use case:
Quick dashboard overview – shows doctor's most recent 5 patients/predictions

5. Get All Prediction History (for current doctor)
   Endpoint: GET /all
   Description:
   Returns all prediction/history records created by the currently authenticated doctor.
   Includes full patient details for each record. Records are sorted from newest to oldest.
   Headers:
   textAuthorization: Bearer <jwt_token>
   URL Parameters: None
   Query Parameters: None (at this moment – can be extended later with pagination)
   Success Response (200):
   JSON{
   "success": true,
   "data": [
   {
   "id": "550e8400-e29b-41d4-a716-446655440000",
   "patient_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
   "doctor_id": "123e4567-e89b-12d3-a456-426614174000",
   "date": "2026-01-10T14:35:22.000Z",
   // ... all other history fields ...
   "Patient": {
   "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
   "full_name": "Ranil Perera",
   "nic": "198512345678",
   "age": 52,
   "gender": "Male",
   // ... other patient fields ...
   }
   },
   // ... all records of this doctor ...
   ]
   }
   Error Responses:

401 Unauthorized
500 Internal Server Error

Use case:
Full patient history review, export functionality, statistics, searching within doctor's own records

6. Get Single Prediction / History Record Detail
   Endpoint: GET /:id
   Description:
   Returns complete details of one specific history/prediction record by its ID.
   Includes full patient details and (optionally) doctor information.
   Security note: Only the doctor who created this record can access it.
   Headers:
   textAuthorization: Bearer <jwt_token>
   URL Parameters:

id (UUID) – History record ID

Success Response (200):
JSON{
"success": true,
"data": {
"id": "550e8400-e29b-41d4-a716-446655440000",
"patient_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
"doctor_id": "123e4567-e89b-12d3-a456-426614174000",
"date": "2026-01-10T14:35:22.000Z",
"probability": "87.50",
"hdl_cholesterol": "42.30",
"ldl_cholesterol": "138.70",
"bmi": "29.80",
"age": 52,
"diet_score": "6.20",
"smoking_status": "Former smoker",
"prediction_value": "1.00",
"heart_rate": 88,
"doctor_note": "Recommend strict diet control and follow-up in 2 weeks",
"is_deleted": false,
"createdAt": "2026-01-10T14:35:22.000Z",
"updatedAt": "2026-01-10T14:35:22.000Z",
"Patient": {
"id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
"full_name": "Ranil Perera",
"profile_image": "https://...",
"nic": "198512345678",
"joining_date": "2025-11-15T09:20:00.000Z",
"age": 52,
"gender": "Male",
"is_deleted": false
},
"Doctor": {
"id": "123e4567-e89b-12d3-a456-426614174000",
"full_name": "Dr. Nimal Jayasinghe"
// ... other doctor fields if needed ...
}
}
}
Error Responses:

401 Unauthorized – invalid/missing token
403 Forbidden – Trying to access another doctor's record
404 Not Found – History record doesn't exist or is soft-deleted
500 Server Error

Use case:
Detailed view when doctor clicks on any history item in list/dashboard

### Key Features

✅ **JWT Authentication** - All endpoints require valid JWT token
✅ **Automatic doctor_id extraction** - From JWT token payload
✅ **Authorization checks** - Only record creator can update/delete
✅ **Soft delete** - Data preserved with is_deleted flag
✅ **Patient validation** - Ensures patient exists before creating history
✅ **Comprehensive error handling** - Detailed error messages

---

### cURL Examples

**Add History Record:**

```bash
curl -X POST http://localhost:5000/api/history/add \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": "patient-uuid",
    "probability": 0.85,
    "hdl_cholesterol": 45.50,
    "ldl_cholesterol": 120.30,
    "bmi": 28.5,
    "age": 45,
    "diet_score": 7.5,
    "smoking_status": "Non-smoker",
    "prediction_value": 0.85,
    "heart_rate": 72,
    "doctor_note": "Patient is doing well"
  }'
```

**Update History Doctor Note:**

```bash
curl -X PUT http://localhost:5000/api/history/update/history-uuid \
  -H "Authorization: Bearer <jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_note": "Updated notes - patient shows improvement"
  }'
```

**Delete History Record:**

```bash
curl -X DELETE http://localhost:5000/api/history/delete/history-uuid \
  -H "Authorization: Bearer <jwt_token>"
```

---

### JWT Token Structure

The JWT token payload should contain the doctor information:

```json
{
  "id": "doctor-uuid",
  "email": "doctor@example.com",
  "full_name": "Dr. John Doe",
  "iat": 1234567890
}
```

The `doctor_id` is extracted from the `id` field in the JWT token payload.

---

### Authorization Flow

#### Add History

1. Doctor sends request with JWT token
2. System extracts `doctor_id` from token
3. System validates patient exists
4. History record created with extracted `doctor_id`

#### Update History

1. Doctor sends request with JWT token to update specific history ID
2. System verifies history record exists
3. System extracts `doctor_id` from token
4. **Authorization Check:** Compare token `doctor_id` with history `doctor_id`
5. If match: Update allowed
6. If no match: Return 403 Forbidden

#### Delete History

1. Doctor sends request with JWT token to delete specific history ID
2. System verifies history record exists
3. System extracts `doctor_id` from token
4. **Authorization Check:** Compare token `doctor_id` with history `doctor_id`
5. If match: Soft delete allowed (set is_deleted = true)
6. If no match: Return 403 Forbidden
