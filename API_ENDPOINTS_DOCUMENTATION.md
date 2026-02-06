# Diabetes Backend - Complete API Endpoints Documentation

## Project Overview

- **Project Name**: Diabetes Backend
- **Framework**: Node.js/Express
- **Database**: MySQL (via Sequelize ORM)
- **Port**: Configurable via environment variable (PORT)
- **Base URL**: `http://localhost:{PORT}`

---

## API Endpoints by Module

### 1. DOCTOR ROUTES (`/api/doctor`)

#### 1.1 Doctor Sign Up

- **Method**: `POST`
- **Endpoint**: `/api/doctor/signup`
- **Authentication**: None required
- **Description**: Register a new doctor account
- **Request Body**:
  ```json
  {
    "email": "string",
    "password": "string",
    "full_name": "string",
    "license_number": "string",
    "specialization": "string"
  }
  ```
- **Success Response** (Status: 201):
  ```json
  {
    "message": "Doctor registered successfully",
    "doctor": {
      "id": "number",
      "email": "string",
      "full_name": "string",
      "license_number": "string",
      "specialization": "string"
    },
    "token": "JWT_TOKEN_STRING"
  }
  ```
- **Error Response** (Status: 400):
  ```json
  {
    "message": "error_message"
  }
  ```

---

#### 1.2 Doctor Login

- **Method**: `POST`
- **Endpoint**: `/api/doctor/login`
- **Authentication**: None required
- **Description**: Authenticate doctor and receive JWT token
- **Request Body**:
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "message": "Login successful",
    "doctor": {
      "id": "number",
      "email": "string",
      "full_name": "string",
      "license_number": "string",
      "specialization": "string"
    },
    "token": "JWT_TOKEN_STRING"
  }
  ```
- **Error Response** (Status: 400):
  ```json
  {
    "message": "Invalid credentials or doctor not found"
  }
  ```

---

#### 1.3 Update Doctor Details

- **Method**: `PUT`
- **Endpoint**: `/api/doctor/update`
- **Authentication**: Required (Bearer token in Authorization header)
- **Description**: Update doctor profile information
- **Request Header**:
  ```
  Authorization: Bearer <JWT_TOKEN>
  ```
- **Request Body**:
  ```json
  {
    "full_name": "string",
    "specialization": "string",
    "phone_number": "string",
    "address": "string"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "message": "Doctor details updated successfully",
    "doctor": {
      "id": "number",
      "email": "string",
      "full_name": "string",
      "specialization": "string",
      "phone_number": "string",
      "address": "string"
    }
  }
  ```
- **Error Response** (Status: 400):
  ```json
  {
    "message": "error_message"
  }
  ```

---

#### 1.4 Update Doctor Password

- **Method**: `PUT`
- **Endpoint**: `/api/doctor/update-password`
- **Authentication**: Required (Bearer token in Authorization header)
- **Description**: Change doctor password
- **Request Header**:
  ```
  Authorization: Bearer <JWT_TOKEN>
  ```
- **Request Body**:
  ```json
  {
    "old_password": "string",
    "new_password": "string"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "message": "Password updated successfully"
  }
  ```
- **Error Response** (Status: 400):
  ```json
  {
    "message": "Old password is incorrect" or other error message
  }
  ```

---

### 2. PATIENT ROUTES (`/api/patient`)

#### 2.1 Add New Patient

- **Method**: `POST`
- **Endpoint**: `/api/patient/add`
- **Authentication**: None required
- **Description**: Create a new patient record
- **Request Body**:
  ```json
  {
    "full_name": "string (required)",
    "nic": "string (required, must be unique)",
    "profile_image": "string (optional, base64 or URL)",
    "age": "number (optional)",
    "gender": "string (optional, values: Male/Female/Other)"
  }
  ```
- **Success Response** (Status: 201):
  ```json
  {
    "success": true,
    "data": {
      "id": "number",
      "full_name": "string",
      "nic": "string",
      "profile_image": "string",
      "age": "number",
      "gender": "string",
      "is_deleted": false,
      "created_at": "ISO_DATE_STRING",
      "updated_at": "ISO_DATE_STRING"
    },
    "message": "Patient added successfully"
  }
  ```
- **Error Response - Missing Fields** (Status: 400):
  ```json
  {
    "success": false,
    "error": "Missing required fields",
    "required_fields": ["full_name", "nic"],
    "received": ["list_of_received_fields"]
  }
  ```
- **Error Response - Invalid Gender** (Status: 400):
  ```json
  {
    "success": false,
    "error": "Invalid gender value",
    "valid_values": ["Male", "Female", "Other"]
  }
  ```
- **Error Response - Duplicate NIC** (Status: 409):
  ```json
  {
    "success": false,
    "error": "NIC already exists"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to add patient"
  }
  ```

---

#### 2.2 Update Patient Details

- **Method**: `PUT`
- **Endpoint**: `/api/patient/update/:id`
- **Authentication**: None required
- **Description**: Update patient information (partial update allowed)
- **URL Parameters**:
  - `id`: Patient ID (required)
- **Request Body** (any or all fields are optional):
  ```json
  {
    "full_name": "string",
    "nic": "string",
    "profile_image": "string",
    "age": "number",
    "gender": "string"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "data": {
      "id": "number",
      "full_name": "string",
      "nic": "string",
      "profile_image": "string",
      "age": "number",
      "gender": "string",
      "is_deleted": false,
      "created_at": "ISO_DATE_STRING",
      "updated_at": "ISO_DATE_STRING"
    },
    "message": "Patient updated successfully"
  }
  ```
- **Error Response - Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "Patient not found"
  }
  ```
- **Error Response - Invalid Gender** (Status: 400):
  ```json
  {
    "success": false,
    "error": "Invalid gender value",
    "valid_values": ["Male", "Female", "Other"]
  }
  ```
- **Error Response - Duplicate NIC** (Status: 409):
  ```json
  {
    "success": false,
    "error": "NIC already exists"
  }
  ```

---

#### 2.3 Delete Patient (Soft Delete)

- **Method**: `DELETE`
- **Endpoint**: `/api/patient/delete/:id`
- **Authentication**: None required
- **Description**: Soft delete patient (sets is_deleted flag to true)
- **URL Parameters**:
  - `id`: Patient ID (required)
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "message": "Patient deleted successfully"
  }
  ```
- **Error Response - Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "Patient not found"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to delete patient"
  }
  ```

---

#### 2.4 Get All Patients

- **Method**: `GET`
- **Endpoint**: `/api/patient/all`
- **Authentication**: None required
- **Description**: Retrieve all active patients with their history data (history sorted by date, recent to old)
- **Query Parameters**: None
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "number",
        "full_name": "string",
        "nic": "string",
        "profile_image": "string",
        "age": "number",
        "gender": "string",
        "is_deleted": false,
        "created_at": "ISO_DATE_STRING",
        "updated_at": "ISO_DATE_STRING",
        "histories": [
          {
            "id": "number",
            "patient_id": "number",
            "doctor_id": "number",
            "probability": "number",
            "hdl_cholesterol": "number",
            "ldl_cholesterol": "number",
            "bmi": "number",
            "age": "number",
            "diet_score": "number",
            "smoking_status": "string",
            "prediction_value": "string",
            "heart_rate": "number",
            "doctor_note": "string",
            "is_deleted": false,
            "created_at": "ISO_DATE_STRING",
            "updated_at": "ISO_DATE_STRING"
          }
        ]
      }
    ],
    "count": "number",
    "message": "Patients retrieved successfully"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to retrieve patients"
  }
  ```

---

#### 2.5 Get Patient By ID

- **Method**: `GET`
- **Endpoint**: `/api/patient/:id`
- **Authentication**: None required
- **Description**: Retrieve specific patient with all history data
- **URL Parameters**:
  - `id`: Patient ID (required)
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "data": {
      "id": "number",
      "full_name": "string",
      "nic": "string",
      "profile_image": "string",
      "age": "number",
      "gender": "string",
      "is_deleted": false,
      "created_at": "ISO_DATE_STRING",
      "updated_at": "ISO_DATE_STRING",
      "histories": [
        {
          "id": "number",
          "patient_id": "number",
          "doctor_id": "number",
          "probability": "number",
          "hdl_cholesterol": "number",
          "ldl_cholesterol": "number",
          "bmi": "number",
          "age": "number",
          "diet_score": "number",
          "smoking_status": "string",
          "prediction_value": "string",
          "heart_rate": "number",
          "doctor_note": "string",
          "is_deleted": false,
          "created_at": "ISO_DATE_STRING",
          "updated_at": "ISO_DATE_STRING"
        }
      ]
    },
    "message": "Patient retrieved successfully"
  }
  ```
- **Error Response - Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "Patient not found"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to retrieve patient"
  }
  ```

---

### 3. HISTORY ROUTES (`/api/history`)

#### 3.1 Add History Record

- **Method**: `POST`
- **Endpoint**: `/api/history/add`
- **Authentication**: Required (Bearer token in Authorization header)
- **Description**: Create a new patient health history record
- **Request Header**:
  ```
  Authorization: Bearer <JWT_TOKEN>
  ```
- **Request Body**:
  ```json
  {
    "patient_id": "number (required)",
    "probability": "number (optional)",
    "hdl_cholesterol": "number (optional)",
    "ldl_cholesterol": "number (optional)",
    "bmi": "number (optional)",
    "age": "number (optional)",
    "diet_score": "number (optional)",
    "smoking_status": "string (optional)",
    "prediction_value": "string (optional)",
    "heart_rate": "number (optional)",
    "doctor_note": "string (optional)"
  }
  ```
- **Success Response** (Status: 201):
  ```json
  {
    "success": true,
    "data": {
      "id": "number",
      "patient_id": "number",
      "doctor_id": "number (from JWT token)",
      "probability": "number",
      "hdl_cholesterol": "number",
      "ldl_cholesterol": "number",
      "bmi": "number",
      "age": "number",
      "diet_score": "number",
      "smoking_status": "string",
      "prediction_value": "string",
      "heart_rate": "number",
      "doctor_note": "string",
      "is_deleted": false,
      "created_at": "ISO_DATE_STRING",
      "updated_at": "ISO_DATE_STRING"
    },
    "message": "History record added successfully"
  }
  ```
- **Error Response - Unauthorized** (Status: 401):
  ```json
  {
    "success": false,
    "error": "Unauthorized - Doctor ID not found in token"
  }
  ```
- **Error Response - Missing Required Field** (Status: 400):
  ```json
  {
    "success": false,
    "error": "Missing required field",
    "required_fields": ["patient_id"]
  }
  ```
- **Error Response - Patient Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "Patient not found"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to add history record"
  }
  ```

---

#### 3.2 Update History Record

- **Method**: `PUT`
- **Endpoint**: `/api/history/update/:id`
- **Authentication**: Required (Bearer token in Authorization header)
- **Description**: Update doctor note in history record (only doctor who created it can update)
- **Request Header**:
  ```
  Authorization: Bearer <JWT_TOKEN>
  ```
- **URL Parameters**:
  - `id`: History ID (required)
- **Request Body**:
  ```json
  {
    "doctor_note": "string"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "data": {
      "id": "number",
      "patient_id": "number",
      "doctor_id": "number",
      "probability": "number",
      "hdl_cholesterol": "number",
      "ldl_cholesterol": "number",
      "bmi": "number",
      "age": "number",
      "diet_score": "number",
      "smoking_status": "string",
      "prediction_value": "string",
      "heart_rate": "number",
      "doctor_note": "string",
      "is_deleted": false,
      "created_at": "ISO_DATE_STRING",
      "updated_at": "ISO_DATE_STRING"
    },
    "message": "History record updated successfully"
  }
  ```
- **Error Response - Unauthorized (No Token)** (Status: 401):
  ```json
  {
    "success": false,
    "error": "Unauthorized - Doctor ID not found in token"
  }
  ```
- **Error Response - Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "History record not found"
  }
  ```
- **Error Response - Forbidden** (Status: 403):
  ```json
  {
    "success": false,
    "error": "Unauthorized - You can only update your own history records"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to update history record"
  }
  ```

---

#### 3.3 Delete History Record (Soft Delete)

- **Method**: `DELETE`
- **Endpoint**: `/api/history/delete/:id`
- **Authentication**: Required (Bearer token in Authorization header)
- **Description**: Soft delete history record (only doctor who created it can delete)
- **Request Header**:
  ```
  Authorization: Bearer <JWT_TOKEN>
  ```
- **URL Parameters**:
  - `id`: History ID (required)
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "message": "History record deleted successfully"
  }
  ```
- **Error Response - Unauthorized (No Token)** (Status: 401):
  ```json
  {
    "success": false,
    "error": "Unauthorized - Doctor ID not found in token"
  }
  ```
- **Error Response - Not Found** (Status: 404):
  ```json
  {
    "success": false,
    "error": "History record not found"
  }
  ```
- **Error Response - Forbidden** (Status: 403):
  ```json
  {
    "success": false,
    "error": "Unauthorized - You can only delete your own history records"
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Failed to delete history record"
  }
  ```

---

### 4. PREDICTION ROUTES (`/api/prediction`)

#### 4.1 Make Diabetes Prediction

- **Method**: `POST`
- **Endpoint**: `/api/prediction/create`
- **Authentication**: Optional (x-user-id header)
- **Description**: Make diabetes risk prediction based on patient data
- **Request Header** (optional):
  ```
  x-user-id: <USER_ID>
  ```
- **Request Body**:
  ```json
  {
    "age": "number (required)",
    "bmi": "number (required)",
    "systolic_bp": "number (required)",
    "diastolic_bp": "number (required)",
    "cholesterol_total": "number (required)",
    "hdl_cholesterol": "number (required)",
    "gender": "string (required, Male/Female)",
    "ethnicity": "string (optional)",
    "education_level": "string (optional)",
    "income_level": "string (optional)",
    "smoking_status": "string (optional)",
    "employment_status": "string (optional)",
    "family_history_diabetes": "number (optional, 0 or 1)",
    "hypertension_history": "number (optional, 0 or 1)",
    "cardiovascular_history": "number (optional, 0 or 1)",
    "alcohol_consumption_per_week": "number (optional)",
    "physical_activity_minutes_per_week": "number (optional)",
    "diet_score": "number (optional)",
    "sleep_hours_per_day": "number (optional)",
    "screen_time_hours_per_day": "number (optional)",
    "waist_to_hip_ratio": "number (optional)",
    "heart_rate": "number (optional)",
    "ldl_cholesterol": "number (optional)",
    "triglycerides": "number (optional)"
  }
  ```
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "data": {
      "diabetes_probability": "number (0-100)",
      "risk_level": "string (Low/Low-Moderate/Moderate/High)",
      "prediction_details": {
        "age": "number",
        "bmi": "number",
        "gender": "string"
      }
    },
    "message": "Diabetes risk prediction completed successfully",
    "metadata": {
      "user_id": "string",
      "processed_at": "ISO_DATE_STRING",
      "input_features": "number"
    }
  }
  ```
- **Error Response - Missing Required Fields** (Status: 400):
  ```json
  {
    "success": false,
    "error": "Missing required patient data",
    "required_fields": [
      "age",
      "bmi",
      "systolic_bp",
      "diastolic_bp",
      "cholesterol_total",
      "hdl_cholesterol",
      "gender"
    ],
    "received": ["list_of_received_fields"]
  }
  ```
- **Error Response - Payload Too Large** (Status: 413):
  ```json
  {
    "error": "Payload too large",
    "max_fields": 50,
    "received": "number"
  }
  ```
- **Error Response - Model Service Unavailable** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Model service unavailable",
    "message": "Prediction model is temporarily unavailable",
    "retry": true,
    "retry_after": 5000
  }
  ```
- **Error Response** (Status: 500):
  ```json
  {
    "success": false,
    "error": "Prediction failed",
    "message": "error_message"
  }
  ```

---

#### 4.2 Prediction Service Health Check

- **Method**: `GET`
- **Endpoint**: `/api/prediction/health`
- **Authentication**: None required
- **Description**: Check if prediction service and ML model are healthy
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "status": "healthy",
    "service": "prediction-service",
    "model": "LightGBM",
    "test_prediction": {
      "probability": "number (0-100)",
      "risk_level": "string"
    },
    "timestamp": "ISO_DATE_STRING"
  }
  ```
- **Error Response** (Status: 503):
  ```json
  {
    "success": false,
    "status": "unhealthy",
    "error": "Prediction service unavailable",
    "message": "error_message",
    "timestamp": "ISO_DATE_STRING"
  }
  ```

---

#### 4.3 Prediction Guidelines

- **Method**: `GET`
- **Endpoint**: `/api/prediction/guidelines`
- **Authentication**: None required
- **Description**: Get information about required fields and risk levels for predictions
- **Success Response** (Status: 200):
  ```json
  {
    "success": true,
    "required_fields": [
      {
        "name": "age",
        "type": "number",
        "required": true
      },
      {
        "name": "bmi",
        "type": "number",
        "required": true
      },
      {
        "name": "systolic_bp",
        "type": "number",
        "required": true
      },
      {
        "name": "diastolic_bp",
        "type": "number",
        "required": true
      },
      {
        "name": "cholesterol_total",
        "type": "number",
        "required": true
      },
      {
        "name": "hdl_cholesterol",
        "type": "number",
        "required": true
      },
      {
        "name": "gender",
        "type": "string",
        "required": true,
        "example": "Male/Female"
      },
      {
        "name": "ethnicity",
        "type": "string",
        "required": false
      },
      {
        "name": "family_history_diabetes",
        "type": "number",
        "required": false,
        "example": "0 or 1"
      },
      {
        "name": "hypertension_history",
        "type": "number",
        "required": false,
        "example": "0 or 1"
      }
    ],
    "risk_levels": {
      "Low": "Less than 20% probability",
      "Low-Moderate": "20-40% probability",
      "Moderate": "40-70% probability",
      "High": "More than 70% probability"
    },
    "example_request": {
      "age": 50,
      "bmi": 28.5,
      "gender": "Male",
      "systolic_bp": 135,
      "diastolic_bp": 88
    }
  }
  ```

---

## Authentication

### JWT Token Authentication

- Endpoints requiring authentication expect an `Authorization` header with the format: `Bearer <JWT_TOKEN>`
- The JWT token is obtained from doctor signup or login endpoints
- The token contains the doctor's ID which is extracted for authorization checks

### Protected Endpoints

The following endpoints require JWT authentication:

- `PUT /api/doctor/update`
- `PUT /api/doctor/update-password`
- `POST /api/history/add`
- `PUT /api/history/update/:id`
- `DELETE /api/history/delete/:id`

---

## Response Status Codes

| Code | Meaning                                                       |
| ---- | ------------------------------------------------------------- |
| 200  | OK - Successful GET, PUT, DELETE requests                     |
| 201  | Created - Successful POST requests                            |
| 400  | Bad Request - Invalid input or missing required fields        |
| 401  | Unauthorized - Missing or invalid authentication token        |
| 403  | Forbidden - Authenticated user lacks permission               |
| 404  | Not Found - Resource does not exist                           |
| 409  | Conflict - Duplicate unique field (e.g., NIC)                 |
| 413  | Payload Too Large - Request body exceeds limit                |
| 500  | Internal Server Error - Server-side error                     |
| 503  | Service Unavailable - External service (ML model) unavailable |

---

## Error Handling

All error responses follow a consistent structure:

```json
{
  "success": false,
  "error": "Error description",
  "message": "Additional details (optional)"
}
```

---

## Data Models Summary

### Doctor

- `id`: Unique identifier
- `email`: Doctor email (unique)
- `password`: Hashed password
- `full_name`: Doctor's full name
- `license_number`: Medical license number
- `specialization`: Medical specialization
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Patient

- `id`: Unique identifier
- `full_name`: Patient's full name
- `nic`: National ID number (unique)
- `profile_image`: Profile image (base64 or URL)
- `age`: Patient's age
- `gender`: Male/Female/Other
- `is_deleted`: Soft delete flag
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### History

- `id`: Unique identifier
- `patient_id`: Reference to patient
- `doctor_id`: Reference to doctor who created the record
- `probability`: Diabetes probability percentage
- `hdl_cholesterol`: HDL cholesterol level
- `ldl_cholesterol`: LDL cholesterol level
- `bmi`: Body Mass Index
- `age`: Patient age at time of record
- `diet_score`: Diet quality score
- `smoking_status`: Smoking status
- `prediction_value`: Prediction result value
- `heart_rate`: Heart rate measurement
- `doctor_note`: Doctor's notes
- `is_deleted`: Soft delete flag
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

---

## Notes

1. **Soft Deletes**: Both Patient and History records use soft deletion (is_deleted flag) rather than hard deletion
2. **Pagination**: Not currently implemented (returns all records)
3. **Validation**: Server-side validation is performed on all inputs
4. **ML Model**: Predictions are powered by a LightGBM model via Python service
5. **Authorization**: History records can only be updated/deleted by the doctor who created them
6. **Base URL**: All endpoints are prefixed with `/api/`

---

**Last Updated**: January 7, 2026
