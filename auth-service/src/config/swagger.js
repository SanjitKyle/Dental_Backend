import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Auth Service API',
            version: '1.0.0',
            description: 'API documentation for Auth Service',
        },
        servers: [
            {
                url: 'http://localhost:5001',
                description: 'Direct Auth Service (Local Port 5001)',
            },
            {
                url: 'http://localhost:5000',
                description: 'Local API Gateway (Port 5000)',
            },
            {
                url: 'https://dentalbackend.kyleinfotech.co.in',
                description: 'Production API Gateway',
            },
        ],
    },
    apis: ['./src/routes/*.js'],
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app) => {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
};
