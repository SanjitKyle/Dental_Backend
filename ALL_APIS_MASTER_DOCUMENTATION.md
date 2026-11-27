# MASTER BACKEND API SPECIFICATION
## Dermatology & Cosmetology Hospital Management SaaS Platform

**Base Gateway URLs:**
* **Production**: `https://dentalbackend.kyleinfotech.co.in`
* **Local Development**: `http://localhost:5000`

---

## 1. GLOBAL INTEGRATION STANDARDS

### Headers
| Header | Value | Description |
|---|---|---|
| `Authorization` | `Bearer <JWT_TOKEN>` | Required on all protected endpoints. Emitted on login/registration. |
| `Content-Type` | `application/json` | Required for all `POST`, `PUT`, `PATCH` requests. |

### Uniform Success Response (HTTP 200, 201)
```json
{
  "success": true,
  "message": "Resource fetched or updated successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 142,
    "totalPages": 8
  }
}
```

### Uniform Error Response (HTTP 400, 401, 403, 404, 409, 422, 500)
```json
{
  "success": false,
  "message": "Validation failed on submitted payload",
  "errors": [
    { "field": "phone", "message": "Phone number must be a valid 10-digit number" }
  ]
}
```

---

## MODULE 1: AUTHENTICATION & ONBOARDING (`/api/auth`)

### 1.1 Register Clinic & Admin User
* **Endpoint**: `POST /api/auth/register-clinic`
* **Access**: Public
* **Request Body**:
```json
{
  "clinicName": "Apex Derma Clinic",
  "ownerName": "Dr. Rajesh Gupta",
  "email": "dr.rajesh@apexderma.com",
  "password": "Password@123",
  "phone": "+91 98765 43210",
  "city": "Mumbai",
  "state": "Maharashtra",
  "address": "402 Sunrise Plaza, Andheri West",
  "tagline": "Advanced Laser & Clinical Dermatology",
  "website": "https://apexderma.com"
}
```
* **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Clinic tenant and admin account created successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1Ni...",
    "user": {
      "_id": "6745a1f2b...",
      "name": "Dr. Rajesh Gupta",
      "email": "dr.rajesh@apexderma.com",
      "role": "admin",
      "clinicId": "6745a1e8b...",
      "clinicName": "Apex Derma Clinic",
      "permissions": ["CREATE_PATIENT", "EDIT_PATIENT", "MANAGE_BILLING", "MANAGE_QUEUE", "MANAGE_SETTINGS", "..."]
    },
    "clinic": {
      "_id": "6745a1e8b...",
      "name": "Apex Derma Clinic",
      "subscription": { 
        "plan": "GROWTH", 
        "status": "ACTIVE",
        "trialEndsAt": "2027-01-27T10:00:00.000Z",
        "maxDoctors": 5,
        "maxPatients": -1,
        "maxStaff": 20,
        "smsCreditsLimit": 1000
      }
    }
  }
}
```

### 1.2 User Login
* **Endpoint**: `POST /api/auth/login`
* **Access**: Public
* **Request Body**:
```json
{
  "email": "dr.rajesh@apexderma.com",
  "password": "Password@123"
}
```
* **Response (200 OK)**:
```json
{
  "success": true,
  "message": "User logged in successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1Ni...",
    "user": {
      "_id": "6745a1f2b...",
      "email": "dr.rajesh@apexderma.com",
      "role": "admin",
      "clinicId": "6745a1e8b...",
      "clinicName": "Apex Derma Clinic",
      "permissions": [...]
    },
    "clinic": { ... }
  }
}
```

### 1.3 Get Current User Session
* **Endpoint**: `GET /api/auth/me`
* **Access**: Protected (All authenticated roles)
* **Response (200 OK)**: Returns the current user's profile, role, permissions, and clinic metadata.

### 1.4 Register General User Account
* **Endpoint**: `POST /api/auth/register`
* **Access**: Protected (`admin`)
* **Request Body**:
```json
{
  "name": "Ananya Sen",
  "email": "ananya@apexderma.com",
  "password": "Password@123",
  "phone": "+91 98333 44556",
  "role": "staff",
  "permissions": ["CREATE_PATIENT", "EDIT_PATIENT", "MANAGE_QUEUE"]
}
```

---

## MODULE 2: CLINIC SETTINGS & BRANDING (`/api/clinics`)

### 2.1 Get My Clinic Profile
* **Endpoint**: `GET /api/clinics/me`
* **Access**: Protected (All roles)
* **Response (200 OK)**: Returns clinic branding, working hours, logo, and active notification settings.

### 2.2 Update Clinic Settings
* **Endpoint**: `PATCH /api/clinics/me` or `PUT /api/clinics/me`
* **Access**: Protected (`admin`)
* **Request Body**:
```json
{
  "name": "Apex Derma & Laser Center",
  "tagline": "Specialized Aesthetic Dermatology Care",
  "phone": "+91 98765 00000",
  "address": "Suite 402, Sunrise Plaza",
  "city": "Mumbai",
  "state": "Maharashtra",
  "website": "https://apexderma.com",
  "logoUrl": "https://cdn.clinic.com/logo.png",
  "letterheadUrl": "https://cdn.clinic.com/letterhead.png",
  "smsReminders": true,
  "whatsappAlerts": true,
  "emailReceipts": true,
  "autoQueueCalling": false
}
```

---

## MODULE 3: DOCTORS DIRECTORY (`/api/doctors`)

### 3.1 List Doctors
* **Endpoint**: `GET /api/doctors`
* **Access**: Protected (All roles)
* **Query Parameters**:
  * `status`: Filter by status (`Active`, `On Leave`, `Inactive`)
  * `search`: Search by name or email
  * `page`: Default `1`
  * `limit`: Default `20`

### 3.2 Add Doctor
* **Endpoint**: `POST /api/doctors`
* **Access**: Protected (`admin`)
* **Request Body**:
```json
{
  "full_name": "Dr. Sneha Verma",
  "email": "dr.sneha@apexderma.com",
  "phone": "+91 98234 56789",
  "specialization": "Cosmetologist & Aesthetic Laser Specialist",
  "experience_years": 8,
  "qualifications": ["MBBS", "MD (Dermatology)", "FAM (Germany)"],
  "consultation_fee": 1200,
  "shift_start_time": "10:00",
  "shift_end_time": "18:00",
  "working_days": ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
  "status": "Active"
}
```

### 3.3 Get Single Doctor Details
* **Endpoint**: `GET /api/doctors/:id`
* **Access**: Protected (All roles)

### 3.4 Update Doctor
* **Endpoint**: `PUT /api/doctors/:id`
* **Access**: Protected (`admin`)
* **Request Body**: Same fields as creation (partial updates supported).

### 3.5 Deactivate Doctor
* **Endpoint**: `DELETE /api/doctors/:id`
* **Access**: Protected (`admin`)
* Sets status to `Inactive`.

---

## MODULE 4: PATIENT RECORDS & VITALS (`/api/patients`)

### 4.1 List Patients
* **Endpoint**: `GET /api/patients`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Query Parameters**:
  * `search`: Matches `full_name`, `phone`, or `patientNumber`
  * `assigned_doctor_id`: Filter by doctor ID
  * `page`: Page number (Default `1`)
  * `limit`: Page size (Default `20`)

### 4.2 Register New Patient
* **Endpoint**: `POST /api/patients`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Request Body**:
```json
{
  "full_name": "Pooja Sharma",
  "phone": "+91 98111 22334",
  "email": "pooja.sharma@gmail.com",
  "gender": "Female",
  "date_of_birth": "1994-06-15",
  "blood_group": "B+",
  "height": 165,
  "weight": 58,
  "skinType": "Combination",
  "fitzpatrickScale": "Type III",
  "medicalAlerts": ["Penicillin Allergy", "Isotretinoin Therapy", "Keloid Prone"],
  "emergency_contact_name": "Vikas Sharma",
  "emergency_contact_phone": "+91 98111 99887",
  "relation": "Spouse",
  "assigned_doctor_id": "6745a3c9b...",
  "assigned_doctor_name": "Dr. Rajesh Gupta",
  "note": "Patient presents with adult cystic acne flare-ups."
}
```
* **Auto-generated**: Assigns `patientNumber` (e.g. `PT-2026-00421`).

### 4.3 Get Patient by ID
* **Endpoint**: `GET /api/patients/:id`
* **Access**: Protected (`admin`, `doctor`, `staff`)

### 4.4 Update Patient
* **Endpoint**: `PUT /api/patients/:id`
* **Access**: Protected (`admin`, `doctor`, `staff`)

### 4.5 Get & Update Medical Alerts
* **Get Alerts**: `GET /api/patients/:id/alerts`
* **Update Alerts**: `PUT /api/patients/:id/alerts`
  * **Request Body**:
    ```json
    {
      "medicalAlerts": ["Isotretinoin Therapy", "Severe Sun Sensitivity", "Aspirin Allergy"]
    }
    ```

### 4.6 Soft Delete Patient
* **Endpoint**: `DELETE /api/patients/:id`
* **Access**: Protected (`admin`)
* Sets `isDeleted: true`.

---

## MODULE 5: APPOINTMENTS & SCHEDULING (`/api/appointments`)

### 5.1 List Appointments
* **Endpoint**: `GET /api/appointments`
* **Access**: Protected (All roles)
* **Query Parameters**:
  * `date`: `YYYY-MM-DD`
  * `doctorId`: Doctor Mongo ID
  * `patientId`: Patient Mongo ID
  * `status`: `Scheduled`, `Confirmed`, `Completed`, `Cancelled`, `No Show`
  * `visit_type`: `First Visit`, `Follow-up`, `Procedure`, `Routine`
  * `page`, `limit`

### 5.2 Book Appointment
* **Endpoint**: `POST /api/appointments`
* **Access**: Protected (All roles)
* **Request Body**:
```json
{
  "patient": "6745a552b...",
  "doctor": "6745a3c9b...",
  "date": "2026-11-28",
  "start_time": "11:30",
  "end_time": "12:00",
  "service": "Chemical Peel (Salicylic 20%)",
  "visit_type": "Procedure",
  "reasonForVisit": "Acne breakout treatment session 2"
}
```

### 5.3 Reschedule or Update
* **Endpoint**: `PUT /api/appointments/:id`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Request Body**:
```json
{
  "date": "2026-11-29",
  "start_time": "14:00",
  "end_time": "14:30",
  "status": "Confirmed"
}
```

### 5.4 Cancel Appointment
* **Endpoint**: `DELETE /api/appointments/:id`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Request Body**:
```json
{
  "cancellationReason": "Patient requested postponement due to illness"
}
```

### 5.5 Today's Appointments Stats
* **Endpoint**: `GET /api/appointments/stats/today`
* **Access**: Protected (All roles)
* **Response Data**: `{ "total": 18, "scheduled": 8, "confirmed": 4, "completed": 5, "cancelled": 1 }`.

---

## MODULE 6: LIVE OPD QUEUE & TOKEN DISPATCHER (`/api/queue`)

> **Sequential Token Rule**: Tokens auto-reset to `1` every calendar day for each doctor (e.g. `T-01`, `T-02`).

### 6.1 Issue Token for Scheduled or Arriving Patient
* **Endpoint**: `POST /api/queue/issue`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Request Body**:
```json
{
  "doctorId": "6745a3c9b...",
  "doctorName": "Dr. Rajesh Gupta",
  "patientId": "6745a552b...",
  "patientName": "Pooja Sharma",
  "patientPhone": "+91 98111 22334",
  "appointmentId": "6745a811b...",
  "tokenType": "APPOINTMENT"
}
```

### 6.2 Self-Service Kiosk Walk-in Token
* **Endpoint**: `POST /api/queue/walk-in`
* **Access**: Public / Kiosk Mode
* **Request Body**:
```json
{
  "doctorId": "6745a3c9b...",
  "patientName": "Aakash Mehta",
  "patientPhone": "+91 99222 33445",
  "notes": "Walk-in consultation for acute rash"
}
```

### 6.3 Get Live OPD Queue for Doctor
* **Endpoint**: `GET /api/queue/live/:doctorId`
* **Access**: Protected (All roles)
* **Query Parameters**: `date` (`YYYY-MM-DD`, defaults to today)
* **Response Data**: Active tokens in states `WAITING` and `IN_CONSULTATION`.

### 6.4 Transition Queue Token Status
* **Endpoint**: `PATCH /api/queue/:id/status`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Request Body**:
```json
{
  "status": "IN_CONSULTATION"
}
```
* **Permitted Transitions**:
  * `WAITING` $\rightarrow$ `IN_CONSULTATION` (sets `calledAt`)
  * `IN_CONSULTATION` $\rightarrow$ `COMPLETED` (sets `completedAt`)
  * `SKIPPED`
  * `CANCELLED`

### 6.5 Queue Audit Log History
* **Endpoint**: `GET /api/queue`
* **Access**: Protected (`admin`, `doctor`, `staff`)
* **Query Parameters**: `date`, `doctorId`, `status`, `page`, `limit`

---

## MODULE 7: DERMATOLOGY PRESCRIPTIONS (`/api/prescriptions`)

### 7.1 Generate Prescription
* **Endpoint**: `POST /api/prescriptions`
* **Access**: Protected (`admin`, `doctor`)
* **Request Body**:
```json
{
  "patientId": "6745a552b...",
  "doctorId": "6745a3c9b...",
  "appointmentId": "6745a811b...",
  "vitals": {
    "bloodPressure": "120/80",
    "pulse": 76,
    "weight": 58
  },
  "diagnosis": "Grade III Papulopustular Acne Vulgaris",
  "symptoms": ["Inflammatory papules on cheeks", "Comedones on forehead"],
  "medications": [
    {
      "medicineName": "Doxycycline Hyclate",
      "genericName": "Doxycycline",
      "dosageForm": "Capsule",
      "strength": "100mg",
      "dosage": "1 Capsule",
      "frequency": "Twice daily",
      "timing": "After meals with water",
      "duration": { "value": 21, "unit": "Days" },
      "quantity": 42,
      "route": "Oral",
      "instructions": "Avoid direct intense sun exposure after taking",
      "isGenericSubstitutable": true
    },
    {
      "medicineName": "Adapalene + Benzoyl Peroxide Gel",
      "genericName": "Adapalene 0.1% + BPO 2.5%",
      "dosageForm": "Gel",
      "strength": "15g tube",
      "dosage": "Pea-sized amount",
      "frequency": "Once daily",
      "timing": "At bedtime",
      "duration": { "value": 6, "unit": "Weeks" },
      "quantity": 1,
      "route": "Topical",
      "instructions": "Apply to clean, dry skin. Follow with barrier repair moisturizer",
      "isGenericSubstitutable": false
    }
  ],
  "dietaryAdvice": "Avoid high-glycemic index foods and whey protein. Drink 3L water daily.",
  "followUpDate": "2026-12-19",
  "status": "active"
}
```
* **Auto-generated**: Assigns `prescriptionNumber` (e.g. `RX-20261126-0014`).

### 7.2 Get Prescription Details by ID
* **Endpoint**: `GET /api/prescriptions/:id`
* **Access**: Protected (All roles)

### 7.3 Prescription Search & History
* **By Patient**: `GET /api/prescriptions/patient/:patientId`
* **By Doctor**: `GET /api/prescriptions/doctor/:doctorId`
* **By Appointment**: `GET /api/prescriptions/appointment/:appointmentId`
* **By Number**: `GET /api/prescriptions/number/:prescriptionNumber`
* **Update Status**: `PATCH /api/prescriptions/:id/status` (Body: `{ "status": "dispensed" }`)
* **Delete / Cancel**: `DELETE /api/prescriptions/:id`

---

## MODULE 8: INVOICING & GST BILLING (`/api/invoices`)

> **Server-Side Calculation Engine**: Subtotals, item totals, GST tax amounts, and grand totals are strictly calculated server-side to prevent client rate manipulation.

### 8.1 Create Invoice
* **Endpoint**: `POST /api/invoices`
* **Access**: Protected (`admin`, `staff` with `MANAGE_BILLING`)
* **Request Body**:
```json
{
  "patientId": "6745a552b...",
  "doctorId": "6745a3c9b...",
  "appointmentId": "6745a811b...",
  "items": [
    {
      "description": "Dermatology Specialist Consultation",
      "qty": 1,
      "rate": 1200,
      "discount": 200
    },
    {
      "description": "Salicylic Acid 20% Clinical Peel Session",
      "qty": 1,
      "rate": 2500,
      "discount": 0
    }
  ],
  "taxPercent": 18,
  "dueDate": "2026-12-05",
  "notes": "Payment receipt for consultation and procedure"
}
```
* **Auto-calculated Formula**:
  * Item 1: `(1200 * 1) - 200 = 1000`
  * Item 2: `(2500 * 1) - 0 = 2500`
  * Subtotal: `3500`
  * Tax (18%): `630`
  * Grand Total: `4130`
  * Status: `Pending`
  * Assigned `invoiceNumber`: `INV-2026-0089`

### 8.2 Record Payment
* **Endpoint**: `PATCH /api/invoices/:id`
* **Access**: Protected (`admin`, `staff` with `MANAGE_BILLING`)
* **Request Body**:
```json
{
  "paymentMethod": "UPI",
  "paymentDate": "2026-11-26T18:45:00Z",
  "status": "Paid",
  "notes": "Paid via Google Pay transaction Ref: UPI-849204812"
}
```
* **Payment Methods**: `Cash`, `UPI`, `Credit Card`, `Debit Card`, `Bank Transfer`, `Insurance`.

### 8.3 Get Invoices
* **List**: `GET /api/invoices?page=1&limit=20&status=Paid`
* **Single**: `GET /api/invoices/:id`
* **Void Invoice**: `DELETE /api/invoices/:id` (`admin` only)

---

## MODULE 9: ENQUIRY & LEAD CRM (`/api/enquiries`)

### 9.1 Create Lead
* **Endpoint**: `POST /api/enquiries`
* **Access**: Protected (All roles)
* **Request Body**:
```json
{
  "name": "Simran Kaur",
  "phone": "+91 97777 88899",
  "email": "simran.k@yahoo.com",
  "source": "Instagram/Social",
  "interestedService": "HydraFacial Glow Assessment",
  "followUpDate": "2026-11-28",
  "notes": "Inquired via Instagram DM regarding bridal skin brightening packages."
}
```
* **Sources**: `Website`, `Walk-in`, `Instagram/Social`, `Referral`, `Phone Call`.
* **Statuses**: `NEW`, `IN_PROGRESS`, `CONVERTED`, `LOST`.

### 9.2 List Leads
* **Endpoint**: `GET /api/enquiries`
* **Query Parameters**: `status`, `source`, `search`, `page`, `limit`

### 9.3 Convert Lead into Patient
* **Endpoint**: `POST /api/enquiries/:id/convert`
* **Access**: Protected (`admin`, `staff` with `MANAGE_ENQUIRIES`)
* **Request Body**:
```json
{
  "assigned_doctor_id": "6745a3c9b...",
  "gender": "Female",
  "skinType": "Oily",
  "bookFirstAppointment": true,
  "appointmentDate": "2026-11-30",
  "appointmentTime": "14:00"
}
```
* Automatically creates a new `Patient` document and marks the enquiry as `CONVERTED`.

---

## MODULE 10: SKIN TREATMENT MAP & ODONTOGRAMS (`/api/skin-charts` & `/api/odontograms`)

> Replaces dental tooth charts with **Face and Body anatomical skin mapping**.
> *Zero-Downtime Alias*: Both `/api/skin-charts` and `/api/odontograms` route to the same skin charting service.

### 10.1 Get Patient's Skin Chart
* **Endpoint**: `GET /api/skin-charts/patient/:patientId`
* **Access**: Protected (All roles)
* **Supported Regions**: `forehead`, `left_cheek`, `right_cheek`, `nose`, `chin`, `neck`, `chest`, `upper_back`, `arms`.

### 10.2 Tag Anatomical Region Concern
* **Endpoint**: `PATCH /api/skin-charts/patient/:patientId/region/:regionId`
* **Access**: Protected (`admin`, `doctor`)
* **Request Body**:
```json
{
  "concern": "Comedonal & Papular Acne",
  "severity": "Moderate",
  "recommendedTreatment": "Salicylic 20% Peel + Topical Retinoid",
  "notes": "Predominantly closed comedones along central hairline"
}
```
*(Also accepts `/patient/:patientId/tooth/:toothNumber` for backward compatibility).*

### 10.3 Log Clinical Procedure Session
* **Endpoint**: `POST /api/skin-charts/patient/:patientId/procedure`
* **Access**: Protected (`admin`, `doctor`)
* **Request Body**:
```json
{
  "procedureName": "Q-Switched Nd:YAG 1064nm Laser Toning",
  "regionId": "left_cheek",
  "performedBy": "Dr. Sneha Verma",
  "date": "2026-11-26",
  "reactionNotes": "Mild erythema, resolved within 20 mins post soothing mask",
  "nextSessionDue": "2026-12-24"
}
```

### 10.4 Reset / Clear Region Post-Treatment
* **Endpoint**: `POST /api/skin-charts/patient/:patientId/region/:regionId/reset`

---

## MODULE 11: CUSTOM CLINICAL SUPPLY & LAB TRACKER (`/api/lab-orders`)

### 11.1 Create Formulation Order
* **Endpoint**: `POST /api/lab-orders`
* **Access**: Protected (`admin`, `doctor`, `staff` with `MANAGE_LAB`)
* **Request Body**:
```json
{
  "patientId": "6745a552b...",
  "patientName": "Pooja Sharma",
  "patientPhone": "+91 98111 22334",
  "doctorId": "6745a3c9b...",
  "labName": "DermaCare Custom Formulations",
  "productType": "Custom Hydroquinone 4% + Kojic 2% Depigmenting Cream",
  "targetSkinType": "Fitzpatrick Type III",
  "labCost": 850,
  "patientPrice": 1600,
  "expectedDelivery": "2026-12-02",
  "notes": "Custom formulation for post-peel maintenance"
}
```
* **Auto-generated**: Assigns `orderNumber` (e.g. `LAB-2026-081`), `status: "Order Placed"`.

### 11.2 Advance Supply Status
* **Endpoint**: `PATCH /api/lab-orders/:id/status`
* **Request Body**: `{ "status": "Received at Clinic" }`
* **Statuses**: `Order Placed` $\rightarrow$ `Dispatched` $\rightarrow$ `In Transit` $\rightarrow$ `Received at Clinic` $\rightarrow$ `Stocked`.

---

## MODULE 12: STAFF & PERMISSIONS MATRIX (`/api/staff`)

### 12.1 List Staff
* **Endpoint**: `GET /api/staff`
* **Access**: Protected (`admin`, `staff`)

### 12.2 Create Staff Member
* **Endpoint**: `POST /api/staff`
* **Access**: Protected (`admin`)
* **Request Body**:
```json
{
  "name": "Ananya Sen",
  "email": "ananya.nurse@apexderma.com",
  "phone": "+91 98333 44556",
  "designation": "Aesthetic Nurse & Laser Operator",
  "department": "Clinical Procedures",
  "permissions": [
    "CREATE_PATIENT",
    "EDIT_PATIENT",
    "MANAGE_QUEUE",
    "VIEW_PRESCRIPTIONS",
    "MANAGE_LAB"
  ]
}
```

---

## MODULE 13: DASHBOARD KPIS & ANALYTICS (`/api/dashboard/stats`)

### 13.1 Real-Time Analytics
* **Endpoint**: `GET /api/dashboard/stats`
* **Access**: Protected (All roles)
* **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Dashboard statistics fetched successfully",
  "data": {
    "totalPatients": 842,
    "todayAppointments": {
      "total": 18,
      "completed": 7,
      "scheduled": 11
    },
    "queueCount": 4,
    "monthlyRevenue": 248500,
    "pendingBillsCount": 6,
    "pendingBillsAmount": 14200,
    "recentActivities": [
      {
        "type": "APPOINTMENT_COMPLETED",
        "description": "Dr. Rajesh Gupta completed procedure for Pooja Sharma",
        "timestamp": "2026-11-26T18:30:00Z"
      }
    ]
  }
}
```
