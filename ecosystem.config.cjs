module.exports = {
  apps: [
    {
      name: "api-gateway",
      script: "./api-gateway/server.js",
      env: {
        PORT: 5000,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001",
        PATIENT_SERVICE_URL: "http://127.0.0.1:5002",
        DOCTOR_SERVICE_URL: "http://127.0.0.1:5003",
        APPOINTMENT_SERVICE_URL: "http://127.0.0.1:5004",
        ODONTOGRAM_SERVICE_URL: "http://127.0.0.1:5005",
        PRESCRIPTION_SERVICE_URL: "http://127.0.0.1:5006",
        ENQUIRY_SERVICE_URL: "http://127.0.0.1:5007",
        STAFF_SERVICE_URL: "http://127.0.0.1:5008",
        INVOICE_SERVICE_URL: "http://127.0.0.1:5010",
        QUEUE_SERVICE_URL: "http://127.0.0.1:5011",
        CLINIC_SERVICE_URL: "http://127.0.0.1:5012",
        LAB_SERVICE_URL: "http://127.0.0.1:5013",
        AI_SERVICE_URL: "http://127.0.0.1:5009"
      }
    },


    {
      name: "auth-service",
      script: "./auth-service/src/server.js",
      env: {
        PORT: 5001,
        MONGO_URI: "mongodb+srv://kylefront74_db_user:wJm1srU5gEBpEp4T@cluster0.70x8pux.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:wJm1srU5gEBpEp4T@cluster0.70x8pux.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:wJm1srU5gEBpEp4T@cluster0.70x8pux.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "patient-service",
      script: "./patient-service/src/server.js",
      env: {
        PORT: 5002,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "doctor-service",
      script: "./doctor-service/src/server.js",
      env: {
        PORT: 5003,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:VDYRaFw5PiEhnaFN@cluster0.h9cr4n4.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:VDYRaFw5PiEhnaFN@cluster0.h9cr4n4.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:VDYRaFw5PiEhnaFN@cluster0.h9cr4n4.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "appointment-service",
      script: "./appointment-service/src/server.js",
      env: {
        PORT: 5004,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:XHikuo2vQIZyYzNm@cluster0.ya4ys0e.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:XHikuo2vQIZyYzNm@cluster0.ya4ys0e.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:XHikuo2vQIZyYzNm@cluster0.ya4ys0e.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "odontogram-service",
      script: "./odontogram-service/src/server.js",
      env: {
        PORT: 5005,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:CypipLWSQhfxN9S3@cluster0.mmfi6to.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:CypipLWSQhfxN9S3@cluster0.mmfi6to.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:CypipLWSQhfxN9S3@cluster0.mmfi6to.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "prescription-service",
      script: "./prescription-service/src/server.js",
      env: {
        PORT: 5006,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:GDiblD0CAuwEa6VF@cluster0.e2uivrm.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:GDiblD0CAuwEa6VF@cluster0.e2uivrm.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:GDiblD0CAuwEa6VF@cluster0.e2uivrm.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "enquiry-service",
      script: "./enquiry-service/src/server.js",
      env: {
        PORT: 5007,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:rab6qKjFEvAMo37N@cluster0.tzhialp.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:rab6qKjFEvAMo37N@cluster0.tzhialp.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:rab6qKjFEvAMo37N@cluster0.tzhialp.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "staff-service",
      script: "./staff-service/src/server.js",
      env: {
        PORT: 5008,
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        MONGO_URI: "mongodb+srv://kylefront74_db_user:iw5HkUP9sQRZcyp9@cluster0.3pdjxc9.mongodb.net/?appName=Cluster0",
        MONGODB_URI: "mongodb+srv://kylefront74_db_user:iw5HkUP9sQRZcyp9@cluster0.3pdjxc9.mongodb.net/?appName=Cluster0",
        MONGO_URL: "mongodb+srv://kylefront74_db_user:iw5HkUP9sQRZcyp9@cluster0.3pdjxc9.mongodb.net/?appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "invoice-service",
      script: "./invoice-service/src/server.js",
      env: {
        PORT: 5010,
        MONGO_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/dental_invoices?retryWrites=true&w=majority&appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "token-queue",
      script: "./token-queue/src/server.js",
      env: {
        PORT: 5011,
        MONGO_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/dental_token_queue?retryWrites=true&w=majority&appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN",
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth",
        PATIENT_SERVICE_URL: "http://127.0.0.1:5002/api/patients"
      }
    },
    {
      name: "clinic-service",
      script: "./clinic-service/src/server.js",
      env: {
        PORT: 5012,
        MONGO_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/dental_clinics?retryWrites=true&w=majority&appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN",
        AUTH_SERVICE_URL: "http://127.0.0.1:5001/api/auth"
      }
    },
    {
      name: "lab-service",
      script: "./lab-service/src/server.js",
      env: {
        PORT: 5013,
        MONGO_URI: "mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/dental_lab_orders?retryWrites=true&w=majority&appName=Cluster0",
        JWT_SECRET: "HOSPITAL_MAN"
      }
    },
    {
      name: "ai-service",
      script: "./ai-service/src/server.js",
      env: {
        PORT: 5009,
        NODE_TLS_REJECT_UNAUTHORIZED: "0",
        JWT_SECRET: "HOSPITAL_MAN",
        PATIENT_SERVICE_URL: "http://127.0.0.1:5002"
      }
    }
  ]
};


