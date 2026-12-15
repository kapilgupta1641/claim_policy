
const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");

const routesPath = path
  .resolve(__dirname, "../routes/*.js")
  .replace(/\\/g, "/");

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Claims & Policy Management API",
      version: "1.0.0",
      description: "API documentation for Claims & Policy Management System",
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },

  apis: [routesPath],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
