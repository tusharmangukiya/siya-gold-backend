const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'JWL E-commerce API',
      version: '1.0.0',
      description: 'A RESTful API for e-commerce application with Express, Sequelize, and MySQL',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      },
      license: {
        name: 'ISC'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from login endpoint'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com'
            },
            role: {
              type: 'string',
              enum: ['admin', 'user'],
              example: 'user'
            },
            isActive: {
              type: 'boolean',
              example: true
            },
            isVerified: {
              type: 'boolean',
              example: false,
              description: 'Email verification status'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              minLength: 2,
              maxLength: 100,
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com'
            },
            password: {
              type: 'string',
              minLength: 6,
              example: 'password123'
            },
            role: {
              type: 'string',
              enum: ['admin', 'user'],
              default: 'user',
              example: 'user'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com'
            },
            password: {
              type: 'string',
              example: 'password123'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Login successful.'
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/User'
                },
                token: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                }
              }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message here'
            }
          }
        },
        UpdateProfileRequest: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              example: 'John Doe Updated'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john.updated@example.com'
            }
          }
        },
        ChangePasswordRequest: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: {
              type: 'string',
              example: 'oldpassword123'
            },
            newPassword: {
              type: 'string',
              minLength: 6,
              example: 'newpassword123'
            }
          }
        },
        UpdateUserStatusRequest: {
          type: 'object',
          properties: {
            isActive: {
              type: 'boolean',
              example: true
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            user_id: {
              type: 'integer',
              example: 1
            },
            order_number: {
              type: 'string',
              example: 'ORD-1234567890-1234'
            },
            total_amount: {
              type: 'number',
              format: 'float',
              example: 1999.99
            },
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
              example: 'confirmed'
            },
            payment_status: {
              type: 'string',
              enum: ['pending', 'paid', 'failed', 'refunded'],
              example: 'paid'
            },
            payment_method: {
              type: 'string',
              example: 'razorpay'
            },
            razorpay_order_id: {
              type: 'string',
              example: 'order_xxxxxxxxxxxxx'
            },
            razorpay_payment_id: {
              type: 'string',
              example: 'pay_xxxxxxxxxxxxx'
            },
            shipping_address: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                address: { type: 'string' },
                city: { type: 'string' },
                state: { type: 'string' },
                pincode: { type: 'string' },
                phone: { type: 'string' }
              }
            },
            billing_address: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                address: { type: 'string' },
                city: { type: 'string' },
                state: { type: 'string' },
                pincode: { type: 'string' },
                phone: { type: 'string' }
              }
            },
            items: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/OrderItem'
              }
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            order_id: {
              type: 'integer',
              example: 1
            },
            product_id: {
              type: 'integer',
              example: 1
            },
            quantity: {
              type: 'integer',
              example: 2
            },
            price: {
              type: 'number',
              format: 'float',
              example: 999.99
            },
            total: {
              type: 'number',
              format: 'float',
              example: 1999.98
            },
            product: {
              $ref: '#/components/schemas/Product'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Cart: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            user_id: {
              type: 'integer',
              example: 1
            },
            product_id: {
              type: 'integer',
              example: 1
            },
            quantity: {
              type: 'integer',
              example: 2
            },
            product: {
              $ref: '#/components/schemas/Product'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'Product Name'
            },
            description: {
              type: 'string',
              example: 'Product description'
            },
            images: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['http://localhost:3000/uploads/products/image1.jpg']
            },
            price: {
              type: 'number',
              format: 'float',
              example: 999.99
            },
            quantity: {
              type: 'integer',
              example: 100
            },
            category_id: {
              type: 'integer',
              example: 1
            },
            average_rating: {
              type: 'number',
              format: 'float',
              example: 4.5
            },
            clicks: {
              type: 'integer',
              example: 150
            },
            category: {
              $ref: '#/components/schemas/Category'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Category: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            name: {
              type: 'string',
              example: 'Electronics'
            },
            category_id: {
              type: 'integer',
              nullable: true,
              example: null
            },
            subcategories: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Category'
              }
            },
            parent: {
              $ref: '#/components/schemas/Category'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        UpdateOrderStatusRequest: {
          type: 'object',
          required: ['status'],
          properties: {
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
              example: 'shipped'
            }
          }
        },
        UpdatePaymentStatusRequest: {
          type: 'object',
          required: ['payment_status'],
          properties: {
            payment_status: {
              type: 'string',
              enum: ['pending', 'paid', 'failed', 'refunded'],
              example: 'paid'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User registration and authentication endpoints'
      },
      {
        name: 'Admin',
        description: 'Admin-only endpoints for user management'
      },
      {
        name: 'User',
        description: 'User-specific endpoints'
      },
      {
        name: 'Cart',
        description: 'Shopping cart management endpoints'
      },
      {
        name: 'Order',
        description: 'Order and checkout management endpoints'
      }
    ]
  },
  apis: ['./routes/*.js', './server.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

