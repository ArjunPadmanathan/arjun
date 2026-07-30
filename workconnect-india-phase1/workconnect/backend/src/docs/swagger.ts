import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WorkConnect India API',
      version: '0.1.0',
      description:
        'Core API: auth, worker profiles, location search, and the booking state machine. ' +
        'Payments, chat, and live tracking are documented in README.md as Phase 2.',
    },
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/modules/**/*.routes.ts'],
});
