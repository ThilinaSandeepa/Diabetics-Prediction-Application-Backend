## Patient Management API Documentation

### Overview

This document describes all the patient management endpoints available in the diabetes backend system.

---

### Base URL

```
http://localhost:5000/api/patient
```

---

### Endpoints

#### 1. **Add New Patient**

**Endpoint:** `POST /add`

**Description:** Create a new patient record

**Request Body:**

```json
{
  "full_name": "John Doe",
  "profile_image": "base64_encoded_image_string", // Optional
  "nic": "123456789",
  "age": 45,
  "gender": "Male" // Male, Female, or Other
}
```

**Required Fields:**

- `full_name` (string) - Patient's full name
- `nic` (string) - National ID Card number (must be unique)

**Optional Fields:**

- `profile_image` (string) - Base64 encoded image or URL
- `age` (integer) - Patient's age
- `gender` (enum) - Must be "Male", "Female", or "Other"

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "John Doe",
    "profile_image": null,
    "nic": "123456789",
    "age": 45,
    "gender": "Male",
    "joining_date": "2026-01-02T10:30:00.000Z",
    "is_deleted": false,
    "createdAt": "2026-01-02T10:30:00.000Z",
    "updatedAt": "2026-01-02T10:30:00.000Z"
  },
  "message": "Patient added successfully"
}
```

**Error Responses:**

- **400** - Missing required fields
- **409** - NIC already exists
- **500** - Server error

---

#### 2. **Update Patient Details**

**Endpoint:** `PUT /update/:id`

**Description:** Update patient information (partial update - only provided fields are updated)

**URL Parameters:**

- `id` (string) - Patient UUID

**Request Body (all fields optional):**

```json
{
  "full_name": "Jane Doe",
  "profile_image": "new_base64_image",
  "nic": "987654321",
  "age": 50,
  "gender": "Female"
}
```

**Example - Update only name and age:**

```json
{
  "full_name": "Jane Doe",
  "age": 50
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "Jane Doe",
    "profile_image": null,
    "nic": "987654321",
    "age": 50,
    "gender": "Female",
    "joining_date": "2026-01-02T10:30:00.000Z",
    "is_deleted": false,
    "createdAt": "2026-01-02T10:30:00.000Z",
    "updatedAt": "2026-01-02T10:35:00.000Z"
  },
  "message": "Patient updated successfully"
}
```

**Error Responses:**

- **400** - Invalid gender value
- **404** - Patient not found
- **409** - NIC already exists
- **500** - Server error

---

#### 3. **Delete Patient (Soft Delete)**

**Endpoint:** `DELETE /delete/:id`

**Description:** Soft delete a patient (set `is_deleted = true`, does not remove from database)

**URL Parameters:**

- `id` (string) - Patient UUID

**Success Response (200):**

```json
{
  "success": true,
  "message": "Patient deleted successfully"
}
```

**Error Responses:**

- **404** - Patient not found
- **500** - Server error

---

#### 4. **Get All Patients with History**

**Endpoint:** `GET /all`

**Description:** Retrieve all active patients (is_deleted = false) with their complete history data, sorted by date (recent to old)

**Query Parameters:** None

**Success Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "full_name": "John Doe",
      "profile_image": null,
      "nic": "123456789",
      "age": 45,
      "gender": "Male",
      "joining_date": "2026-01-02T10:30:00.000Z",
      "is_deleted": false,
      "createdAt": "2026-01-02T10:30:00.000Z",
      "updatedAt": "2026-01-02T10:30:00.000Z",
      "history": [
        {
          "id": "uuid",
          "patient_id": "uuid",
          "doctor_id": "uuid",
          "date": "2026-01-02T12:00:00.000Z",
          "probability": 0.85,
          "hdl_cholesterol": 45.5,
          "ldl_cholesterol": 120.3,
          "bmi": 28.5,
          "age": 45,
          "diet_score": 7.5,
          "smoking_status": "Non-smoker",
          "heart_rate": 72,
          "doctor_note": "Patient is doing well",
          "is_deleted": false,
          "createdAt": "2026-01-02T12:00:00.000Z",
          "updatedAt": "2026-01-02T12:00:00.000Z"
        }
      ]
    }
  ],
  "count": 1,
  "message": "Patients retrieved successfully"
}
```

**Error Responses:**

- **500** - Server error

---

#### 5. **Get One Patient with History**

**Endpoint:** `GET /:id`

**Description:** Retrieve a specific patient with all their history data, sorted by date (recent to old)

**URL Parameters:**

- `id` (string) - Patient UUID

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "John Doe",
    "profile_image": null,
    "nic": "123456789",
    "age": 45,
    "gender": "Male",
    "joining_date": "2026-01-02T10:30:00.000Z",
    "is_deleted": false,
    "createdAt": "2026-01-02T10:30:00.000Z",
    "updatedAt": "2026-01-02T10:30:00.000Z",
    "history": [
      {
        "id": "uuid",
        "patient_id": "uuid",
        "doctor_id": "uuid",
        "date": "2026-01-02T12:00:00.000Z",
        "probability": 0.85,
        "hdl_cholesterol": 45.5,
        "ldl_cholesterol": 120.3,
        "bmi": 28.5,
        "age": 45,
        "diet_score": 7.5,
        "smoking_status": "Non-smoker",
        "heart_rate": 72,
        "doctor_note": "Patient is doing well",
        "is_deleted": false,
        "createdAt": "2026-01-02T12:00:00.000Z",
        "updatedAt": "2026-01-02T12:00:00.000Z"
      }
    ]
  },
  "message": "Patient retrieved successfully"
}
```

**Error Responses:**

- **404** - Patient not found
- **500** - Server error

---

### Key Features

✅ **Partial Updates** - Update only the fields you need
✅ **Soft Delete** - Data is preserved with `is_deleted = true` flag
✅ **History Sorting** - Patient history automatically sorted from recent to old
✅ **Data Filtering** - Only returns active patients (is_deleted = false)
✅ **Validation** - Validates gender values and required fields
✅ **Unique NIC** - Prevents duplicate NIC entries

---

### cURL Examples

**Add Patient:**

```bash
curl -X POST http://localhost:5000/api/patient/add \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "nic": "123456789",
    "age": 45,
    "gender": "Male"
  }'
```

**Update Patient:**

```bash
curl -X PUT http://localhost:5000/api/patient/update/patient-uuid \
  -H "Content-Type: application/json" \
  -d '{
    "age": 50,
    "gender": "Male"
  }'
```

**Get All Patients:**

```bash
curl http://localhost:5000/api/patient/all
```

**Get One Patient:**

```bash
curl http://localhost:5000/api/patient/patient-uuid
```

**Delete Patient:**

```bash
curl -X DELETE http://localhost:5000/api/patient/delete/patient-uuid
```
