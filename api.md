{
  "swagger": "2.0",
  "info": {
    "title": "Payvast API",
    "description": "REST API documentation",
    "version": "v1"
  },
  "host": "127.0.0.1:8000",
  "schemes": [
    "http"
  ],
  "basePath": "/",
  "consumes": [
    "application/json"
  ],
  "produces": [
    "application/json"
  ],
  "securityDefinitions": {
    "Bearer": {
      "type": "apiKey",
      "name": "Authorization",
      "in": "header",
      "description": "JWT as: Authorization: Bearer \u003Caccess\u003E"
    }
  },
  "security": [
    {
      "Bearer": []
    }
  ],
  "paths": {
    "/admin/applications/": {
      "get": {
        "operationId": "admin_applications_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/AdminFundApplication"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": []
    },
    "/admin/applications/{id}/": {
      "get": {
        "operationId": "admin_applications_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminFundApplication"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/applications/{id}/approve/": {
      "patch": {
        "operationId": "admin_applications_approve",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminFundApplication"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminFundApplication"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/applications/{id}/reject/": {
      "patch": {
        "operationId": "admin_applications_reject",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminFundApplication"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminFundApplication"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/campaigns/": {
      "get": {
        "operationId": "admin_campaigns_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/AdminCampaign"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": []
    },
    "/admin/campaigns/{id}/": {
      "delete": {
        "operationId": "admin_campaigns_delete",
        "description": "",
        "parameters": [],
        "responses": {
          "204": {
            "description": ""
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/donations/": {
      "get": {
        "operationId": "admin_donations_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/AdminDonation"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": []
    },
    "/admin/users/": {
      "get": {
        "operationId": "admin_users_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          },
          {
            "name": "limit",
            "in": "query",
            "description": "Number of results to return per page.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/AdminUserList"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": []
    },
    "/admin/users/{id}/block/": {
      "patch": {
        "operationId": "admin_users_block",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/users/{id}/donations/": {
      "get": {
        "operationId": "admin_users_donations",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserDonationList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/users/{id}/unblock/": {
      "patch": {
        "operationId": "admin_users_unblock",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/admin/users/{id}/verify/": {
      "patch": {
        "operationId": "admin_users_verify",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/applications/submit/": {
      "post": {
        "operationId": "api_applications_submit_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/FundApplicationSubmit"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/FundApplicationSubmit"
            }
          }
        },
        "tags": [
          "Applications"
        ]
      },
      "parameters": []
    },
    "/api/auth/change-password/": {
      "post": {
        "operationId": "api_auth_change-password_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/ChangePassword"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/ChangePasswordSuccess"
            }
          },
          "400": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/ChangePasswordError"
            }
          },
          "429": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/Detail"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/auth/login/": {
      "post": {
        "operationId": "api_auth_login_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/Login"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/LoginResponse"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/auth/logout/": {
      "post": {
        "operationId": "api_auth_logout_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/LogoutBody"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/LogoutSuccess"
            }
          },
          "400": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/Detail"
            }
          },
          "403": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/Detail"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/auth/register/": {
      "post": {
        "operationId": "api_auth_register_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/Register"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/RegisterResponse"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/auth/token/": {
      "post": {
        "operationId": "api_auth_token_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/CustomTokenObtainPair"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/CustomTokenObtainPair"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/auth/token/refresh/": {
      "post": {
        "operationId": "api_auth_token_refresh_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/TokenRefresh"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/TokenRefresh"
            }
          }
        },
        "tags": [
          "Auth"
        ]
      },
      "parameters": []
    },
    "/api/campaigns/": {
      "get": {
        "operationId": "api_campaigns_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/Campaign"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Campaigns"
        ]
      },
      "parameters": []
    },
    "/api/campaigns/{id}/": {
      "get": {
        "operationId": "api_campaigns_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/Campaign"
            }
          }
        },
        "tags": [
          "Campaigns"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/donations/": {
      "get": {
        "operationId": "api_donations_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/Donation"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Donations"
        ]
      },
      "parameters": []
    },
    "/api/donations/campaign/{campaign_id}/": {
      "get": {
        "operationId": "api_donations_campaign_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/Donation"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Donations"
        ]
      },
      "parameters": [
        {
          "name": "campaign_id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/donations/create/": {
      "post": {
        "operationId": "api_donations_create_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/DonationCreate"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/DonationCreate"
            }
          }
        },
        "tags": [
          "api"
        ]
      },
      "parameters": []
    },
    "/api/donations/{id}/": {
      "get": {
        "operationId": "api_donations_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/Donation"
            }
          }
        },
        "tags": [
          "Donations"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/fund-applications/": {
      "get": {
        "operationId": "api_fund-applications_list",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "type": "array",
              "items": {
                "$ref": "#/definitions/FundOwnerApplication"
              }
            }
          }
        },
        "tags": [
          "Fund owner applications"
        ]
      },
      "post": {
        "operationId": "api_fund-applications_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/FundOwnerApplication"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/FundOwnerApplication"
            }
          }
        },
        "tags": [
          "Fund owner applications"
        ]
      },
      "parameters": []
    },
    "/api/fund-applications/{id}/review/": {
      "patch": {
        "operationId": "api_fund-applications_review_partial_update",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": ""
          }
        },
        "tags": [
          "Fund owner applications"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "description": "A unique integer value identifying this fund owner application.",
          "required": true,
          "type": "integer"
        }
      ]
    },
    "/api/fund-owner/": {
      "get": {
        "operationId": "api_fund-owner_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/OrganizationPublic"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Organizations"
        ]
      },
      "parameters": []
    },
    "/api/fund-owner/donations/": {
      "get": {
        "operationId": "api_fund-owner_donations_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/Donation"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Fund owner"
        ]
      },
      "parameters": []
    },
    "/api/fund-owner/my-funds/": {
      "get": {
        "operationId": "api_fund-owner_my-funds_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/FundOwnerCampaign"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Campaigns"
        ]
      },
      "post": {
        "operationId": "api_fund-owner_my-funds_create",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/FundOwnerCampaignCreate"
            }
          }
        ],
        "responses": {
          "201": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/FundOwnerCampaign"
            }
          }
        },
        "tags": [
          "Campaigns"
        ]
      },
      "parameters": []
    },
    "/api/fund-owner/profile/": {
      "get": {
        "operationId": "api_fund-owner_profile_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/OrganizationPublic"
            }
          }
        },
        "tags": [
          "Fund owner"
        ]
      },
      "put": {
        "operationId": "api_fund-owner_profile_update",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/OrganizationWrite"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/OrganizationWrite"
            }
          }
        },
        "tags": [
          "Fund owner"
        ]
      },
      "patch": {
        "operationId": "api_fund-owner_profile_partial_update",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/OrganizationWrite"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/OrganizationWrite"
            }
          }
        },
        "tags": [
          "Fund owner"
        ]
      },
      "parameters": []
    },
    "/api/fund-owner/{id}/": {
      "get": {
        "operationId": "api_fund-owner_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/OrganizationPublic"
            }
          }
        },
        "tags": [
          "Organizations"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/users/": {
      "get": {
        "operationId": "api_users_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/User"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Users"
        ]
      },
      "parameters": []
    },
    "/api/users/me/": {
      "get": {
        "operationId": "api_users_me_read",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/User"
            }
          }
        },
        "tags": [
          "Users"
        ]
      },
      "put": {
        "operationId": "api_users_me_update",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/UserUpdate"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/UserUpdate"
            }
          }
        },
        "tags": [
          "Users"
        ]
      },
      "patch": {
        "operationId": "api_users_me_partial_update",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/UserUpdate"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/UserUpdate"
            }
          }
        },
        "tags": [
          "Users"
        ]
      },
      "parameters": []
    },
    "/api/v1/admin/users/": {
      "get": {
        "operationId": "api_v1_admin_users_list",
        "description": "",
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "description": "A page number within the paginated result set.",
            "required": false,
            "type": "integer"
          },
          {
            "name": "limit",
            "in": "query",
            "description": "Number of results to return per page.",
            "required": false,
            "type": "integer"
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "required": [
                "count",
                "results"
              ],
              "type": "object",
              "properties": {
                "count": {
                  "type": "integer"
                },
                "next": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "previous": {
                  "type": "string",
                  "format": "uri",
                  "x-nullable": true
                },
                "results": {
                  "type": "array",
                  "items": {
                    "$ref": "#/definitions/AdminUserList"
                  }
                }
              }
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": []
    },
    "/api/v1/admin/users/{id}/block/": {
      "patch": {
        "operationId": "api_v1_admin_users_block",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/v1/admin/users/{id}/donations/": {
      "get": {
        "operationId": "api_v1_admin_users_donations",
        "description": "",
        "parameters": [],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserDonationList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/v1/admin/users/{id}/unblock/": {
      "patch": {
        "operationId": "api_v1_admin_users_unblock",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    },
    "/api/v1/admin/users/{id}/verify/": {
      "patch": {
        "operationId": "api_v1_admin_users_verify",
        "description": "",
        "parameters": [
          {
            "name": "data",
            "in": "body",
            "required": true,
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "",
            "schema": {
              "$ref": "#/definitions/AdminUserList"
            }
          }
        },
        "tags": [
          "Admin"
        ]
      },
      "parameters": [
        {
          "name": "id",
          "in": "path",
          "required": true,
          "type": "string"
        }
      ]
    }
  },
  "definitions": {
    "AdminFundApplication": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "readOnly": true,
          "minLength": 1
        },
        "phone": {
          "title": "Phone",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "fund_name": {
          "title": "Fund name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "status": {
          "title": "Status",
          "type": "string",
          "enum": [
            "pending",
            "approved",
            "rejected"
          ],
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "AdminCampaign": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "organization": {
          "title": "Organization",
          "type": "integer",
          "readOnly": true
        },
        "organization_name": {
          "title": "Organization name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "AdminDonation": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "amount": {
          "title": "Amount",
          "type": "integer",
          "readOnly": true
        },
        "user": {
          "title": "User",
          "type": "integer",
          "readOnly": true
        },
        "donor_username": {
          "title": "Donor username",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "donor_email": {
          "title": "Donor email",
          "type": "string",
          "readOnly": true
        },
        "campaign": {
          "title": "Campaign",
          "type": "integer",
          "readOnly": true
        },
        "campaign_name": {
          "title": "Campaign name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "organization_name": {
          "title": "Organization name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "AdminUserList": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "username": {
          "title": "Username",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "readOnly": true,
          "minLength": 1,
          "x-nullable": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        },
        "campaigns_count": {
          "title": "Campaigns count",
          "type": "integer",
          "readOnly": true,
          "minimum": 0
        },
        "donations_count": {
          "title": "Donations count",
          "type": "integer",
          "readOnly": true,
          "minimum": 0
        },
        "total_donated": {
          "title": "Total donated",
          "type": "integer",
          "readOnly": true,
          "minimum": 0
        },
        "is_verified": {
          "title": "Is verified",
          "type": "boolean",
          "readOnly": true
        },
        "is_blocked": {
          "title": "Is blocked",
          "type": "boolean",
          "readOnly": true
        }
      }
    },
    "AdminUserDonationList": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "amount": {
          "title": "Amount",
          "type": "integer",
          "readOnly": true
        },
        "campaign_name": {
          "title": "Campaign name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "status": {
          "title": "Status",
          "type": "string",
          "enum": [
            "pending",
            "completed",
            "failed"
          ],
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "FundApplicationSubmit": {
      "required": [
        "name",
        "email",
        "phone",
        "fund_name"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "maxLength": 254,
          "minLength": 1
        },
        "phone": {
          "title": "Phone",
          "type": "string",
          "pattern": "^\\+?[1-9]\\d{6,14}$",
          "maxLength": 20,
          "minLength": 1
        },
        "fund_name": {
          "title": "Fund name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "status": {
          "title": "Status",
          "type": "string",
          "enum": [
            "pending",
            "approved",
            "rejected"
          ],
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "ChangePassword": {
      "required": [
        "old_password",
        "new_password",
        "confirm_password"
      ],
      "type": "object",
      "properties": {
        "old_password": {
          "title": "Old password",
          "type": "string",
          "maxLength": 128,
          "minLength": 1
        },
        "new_password": {
          "title": "New password",
          "type": "string",
          "maxLength": 128,
          "minLength": 8
        },
        "confirm_password": {
          "title": "Confirm password",
          "type": "string",
          "maxLength": 128,
          "minLength": 8
        }
      }
    },
    "ChangePasswordSuccess": {
      "required": [
        "message"
      ],
      "type": "object",
      "properties": {
        "message": {
          "title": "Message",
          "type": "string",
          "minLength": 1
        }
      }
    },
    "ChangePasswordError": {
      "required": [
        "error",
        "code"
      ],
      "type": "object",
      "properties": {
        "error": {
          "title": "Error",
          "type": "string",
          "minLength": 1
        },
        "code": {
          "title": "Code",
          "type": "string",
          "minLength": 1
        }
      }
    },
    "Detail": {
      "required": [
        "detail"
      ],
      "type": "object",
      "properties": {
        "detail": {
          "title": "Detail",
          "type": "string",
          "minLength": 1
        }
      }
    },
    "Login": {
      "required": [
        "username",
        "password"
      ],
      "type": "object",
      "properties": {
        "username": {
          "title": "Username",
          "type": "string",
          "maxLength": 150,
          "minLength": 1
        },
        "password": {
          "title": "Password",
          "type": "string",
          "maxLength": 128,
          "minLength": 1
        }
      }
    },
    "Organization": {
      "required": [
        "name"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "verified": {
          "title": "Verified",
          "type": "boolean",
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "User": {
      "required": [
        "username",
        "name",
        "role"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "username": {
          "title": "Username",
          "type": "string",
          "maxLength": 150,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "maxLength": 254,
          "x-nullable": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "role": {
          "title": "Role",
          "type": "string",
          "enum": [
            "admin",
            "fund_owner"
          ]
        },
        "organization": {
          "$ref": "#/definitions/Organization"
        },
        "is_active": {
          "title": "Is active",
          "type": "boolean",
          "readOnly": true
        },
        "is_verified": {
          "title": "Is verified",
          "type": "boolean",
          "readOnly": true
        },
        "is_blocked": {
          "title": "Is blocked",
          "type": "boolean",
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "AuthTokens": {
      "type": "object",
      "properties": {
        "access": {
          "title": "Access",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "refresh": {
          "title": "Refresh",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        }
      }
    },
    "LoginResponse": {
      "type": "object",
      "properties": {
        "user": {
          "$ref": "#/definitions/User"
        },
        "tokens": {
          "$ref": "#/definitions/AuthTokens"
        }
      }
    },
    "LogoutBody": {
      "required": [
        "refresh"
      ],
      "type": "object",
      "properties": {
        "refresh": {
          "title": "Refresh",
          "type": "string",
          "maxLength": 512,
          "minLength": 1
        }
      }
    },
    "LogoutSuccess": {
      "required": [
        "message"
      ],
      "type": "object",
      "properties": {
        "message": {
          "title": "Message",
          "type": "string",
          "minLength": 1
        }
      }
    },
    "Register": {
      "required": [
        "username",
        "name",
        "password",
        "password_confirm",
        "role"
      ],
      "type": "object",
      "properties": {
        "username": {
          "title": "Username",
          "type": "string",
          "maxLength": 150,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "x-nullable": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "password": {
          "title": "Password",
          "type": "string",
          "maxLength": 128,
          "minLength": 8
        },
        "password_confirm": {
          "title": "Password confirm",
          "type": "string",
          "maxLength": 128,
          "minLength": 8
        },
        "role": {
          "title": "Role",
          "type": "string",
          "enum": [
            "admin",
            "fund_owner"
          ]
        },
        "organization": {
          "title": "Organization",
          "type": "integer",
          "x-nullable": true
        }
      }
    },
    "RegisterResponse": {
      "type": "object",
      "properties": {
        "user": {
          "$ref": "#/definitions/User"
        },
        "tokens": {
          "$ref": "#/definitions/AuthTokens"
        }
      }
    },
    "CustomTokenObtainPair": {
      "required": [
        "username",
        "password"
      ],
      "type": "object",
      "properties": {
        "username": {
          "title": "Username",
          "type": "string",
          "minLength": 1
        },
        "password": {
          "title": "Password",
          "type": "string",
          "minLength": 1
        }
      }
    },
    "TokenRefresh": {
      "required": [
        "refresh"
      ],
      "type": "object",
      "properties": {
        "refresh": {
          "title": "Refresh",
          "type": "string",
          "minLength": 1
        },
        "access": {
          "title": "Access",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        }
      }
    },
    "Campaign": {
      "required": [
        "name",
        "organization"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "organization": {
          "title": "Organization",
          "type": "integer"
        },
        "organization_name": {
          "title": "Organization name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "Donation": {
      "required": [
        "amount",
        "campaign"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "amount": {
          "title": "Amount",
          "type": "integer",
          "maximum": 9.223372036854776e+18,
          "minimum": 1
        },
        "user": {
          "title": "User",
          "type": "integer",
          "readOnly": true
        },
        "donor_username": {
          "title": "Donor username",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "donor_email": {
          "title": "Donor email",
          "type": "string",
          "readOnly": true
        },
        "campaign": {
          "title": "Campaign",
          "type": "integer"
        },
        "campaign_name": {
          "title": "Campaign name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "DonationCreate": {
      "required": [
        "campaign",
        "amount"
      ],
      "type": "object",
      "properties": {
        "campaign": {
          "title": "Campaign",
          "type": "integer"
        },
        "amount": {
          "title": "Amount",
          "type": "integer",
          "maximum": 9.223372036854776e+18,
          "minimum": 1
        }
      }
    },
    "FundOwnerApplication": {
      "required": [
        "full_name",
        "email",
        "description"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "full_name": {
          "title": "Full name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "maxLength": 254,
          "minLength": 1
        },
        "phone": {
          "title": "Phone",
          "type": "string",
          "maxLength": 32
        },
        "description": {
          "title": "Description",
          "type": "string",
          "minLength": 1
        },
        "status": {
          "title": "Status",
          "type": "string",
          "enum": [
            "pending",
            "approved",
            "rejected"
          ],
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        },
        "reviewed_at": {
          "title": "Reviewed at",
          "type": "string",
          "format": "date-time",
          "readOnly": true,
          "x-nullable": true
        }
      }
    },
    "OrganizationPublic": {
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "verified": {
          "title": "Verified",
          "type": "boolean",
          "readOnly": true
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "FundOwnerCampaign": {
      "required": [
        "name"
      ],
      "type": "object",
      "properties": {
        "id": {
          "title": "ID",
          "type": "integer",
          "readOnly": true
        },
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        },
        "organization": {
          "title": "Organization",
          "type": "integer",
          "readOnly": true
        },
        "organization_name": {
          "title": "Organization name",
          "type": "string",
          "readOnly": true,
          "minLength": 1
        },
        "created_at": {
          "title": "Created at",
          "type": "string",
          "format": "date-time",
          "readOnly": true
        }
      }
    },
    "FundOwnerCampaignCreate": {
      "required": [
        "name"
      ],
      "type": "object",
      "properties": {
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        }
      }
    },
    "OrganizationWrite": {
      "required": [
        "name"
      ],
      "type": "object",
      "properties": {
        "name": {
          "title": "Name",
          "type": "string",
          "maxLength": 255,
          "minLength": 1
        }
      }
    },
    "UserUpdate": {
      "required": [
        "username"
      ],
      "type": "object",
      "properties": {
        "email": {
          "title": "Email",
          "type": "string",
          "format": "email",
          "x-nullable": true
        },
        "username": {
          "title": "Username",
          "type": "string",
          "maxLength": 150,
          "minLength": 1
        }
      }
    }
  }
}
