# MPGS Hosted Checkout Integration

This project demonstrates the integration of Mastercard Payment Gateway Services (MPGS) Hosted Checkout for secure payment processing, including both **Hosted Payment Page** and **Embedded Payment Form** implementations.

## Features

- **Hosted Payment Page**: Redirect-based payment flow using `Checkout.showPaymentPage()`
- **Embedded Payment Form**: In-page payment form using `Checkout.showEmbeddedPage()`
- **Session Management**: Proper session creation and management following MPGS guidelines
- **Callback Handling**: Complete error, cancel, and success callback implementation
- **Return URL Processing**: Handles payment completion redirects
- **Modal Integration**: Demonstrates checkout integration within Bootstrap modals

## Project Structure

```
├── server.js              # Express server with MPGS API endpoints
├── index.html             # Main checkout page with both payment options
├── test-checkout.html     # Comprehensive test page with Hosted Payment Page
├── checkout.js            # Frontend checkout logic
├── checkout-complete.html # Payment completion page
├── test-api.html          # API testing page
├── package.json           # Project dependencies
└── README.md             # This file
```

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Server**:
   ```bash
   npm start
   ```

3. **Access the Application**:
   - Main checkout page: http://localhost:3005
   - Test Hosted Payment Page: http://localhost:3005/test-checkout
   - API test page: http://localhost:3005/test-api

## MPGS Hosted Payment Page Implementation

### Overview

The implementation follows the [MPGS Hosted Checkout documentation](https://test-mib.mtf.gateway.mastercard.com/api/documentation/integrationGuidelines/hostedCheckout/implementingTheHostedPaymentPage.html?locale=en_US) and provides two payment flow options:

1. **Hosted Payment Page** (`Checkout.showPaymentPage()`): Redirects user to MPGS hosted payment page
2. **Embedded Payment Form** (`Checkout.showEmbeddedPage()`): Shows payment form embedded within your website

### Implementation Flow

#### 1. Session Creation
```javascript
// Create checkout session using INITIATE_CHECKOUT
const checkoutData = {
    order: {
        amount: 100.00,
        currency: 'USD',
        id: 'order-' + Date.now(),
        description: 'Test order'
    }
};

const response = await fetch('/api/create-checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(checkoutData)
});
```

#### 2. Checkout Configuration
```javascript
// Configure the Checkout object with session ID
Checkout.configure({
    session: {
        id: checkoutResult.session.id
    }
});
```

#### 3. Payment Flow Selection

**Hosted Payment Page (Redirect-based):**
```javascript
// Redirects to MPGS hosted payment page
Checkout.showPaymentPage();
```

**Embedded Payment Form (In-page):**
```javascript
// Shows payment form embedded in specified container
Checkout.showEmbeddedPage('#payment-container');
```

### Callback Functions

The implementation includes all required callback functions:

```javascript
// Error handling
function errorCallback(error) {
    console.error('Payment Error:', error);
    // Handle payment errors
}

// Payment cancellation
function cancelCallback() {
    console.log('Payment cancelled');
    // Handle payment cancellation
}

// Payment completion
function completeCallback(response) {
    console.log('Payment completed:', response);
    // Handle successful payment
}

// Before redirect (for Hosted Payment Page)
function beforeRedirectCallback() {
    console.log('Before redirect callback');
    // Handle pre-redirect logic
}

// After redirect (for Hosted Payment Page)
function afterRedirectCallback() {
    console.log('After redirect callback');
    // Handle post-redirect logic
}
```

### Return URL Processing

The implementation handles return from the Hosted Payment Page:

```javascript
// Check for return from payment page
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const result = urlParams.get('result');
    const sessionId = urlParams.get('session.id');
    
    if (result && sessionId) {
        if (result === 'SUCCESS') {
            showStatus('success', 'Payment completed successfully!');
        } else if (result === 'CANCELLED') {
            showStatus('info', 'Payment was cancelled');
        } else if (result === 'FAILURE') {
            showStatus('error', 'Payment failed');
        }
    }
});
```

## API Endpoints

### POST /api/create-checkout
Creates a complete checkout session with order details using `INITIATE_CHECKOUT`.

**Request Body**:
```json
{
  "order": {
    "amount": 100.00,
    "currency": "USD",
    "id": "order-123",
    "description": "Test order"
  }
}
```

**Response**:
```json
{
  "session": {
    "id": "SESSION0002854895176I58586064N1"
  },
  "order": {
    "amount": 100.00,
    "currency": "USD",
    "id": "order-123"
  }
}
```

### POST /api/create-session
Creates a basic MPGS session (for Hosted Session flow).

### PUT /api/update-session/:sessionId
Updates an existing session with additional data.

## Testing

### Test Cards
Use MPGS test card numbers for testing:
- **Test Visa**: 4111111111111111
- **Test Mastercard**: 5555555555554444
- **Any future expiry date**
- **Any 3-digit CVV**

### Test Scenarios

1. **Hosted Payment Page Flow**:
   - Click "Pay with Hosted Payment Page"
   - User is redirected to MPGS payment page
   - Complete payment with test card
   - User is redirected back to your site

2. **Embedded Payment Form Flow**:
   - Click "Pay with Embedded Form"
   - Payment form appears in modal
   - Complete payment with test card
   - Payment result shown in modal

3. **Error Handling**:
   - Test with invalid card numbers
   - Test payment cancellation
   - Test network errors

## Configuration

The server is configured with test credentials for the MPGS sandbox environment:

- **Base URL**: `https://test-mib.mtf.gateway.mastercard.com/api/rest/version/100`
- **Merchant ID**: `TESTCRYSTALTRL`
- **Authentication**: Basic authentication with encoded credentials
- **Checkout Mode**: `WEBSITE` (for Hosted Payment Page)

## Security Notes

- This implementation uses test credentials for development
- For production, use proper authentication and HTTPS
- Never expose API credentials in client-side code
- Implement proper error handling and validation
- Use environment variables for sensitive configuration

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the server is running and CORS is properly configured
2. **Session Creation Fails**: Check API credentials and network connectivity
3. **Payment Form Not Loading**: Verify the MPGS SDK is loaded correctly
4. **Redirect Issues**: Ensure return URLs are properly configured

### Debug Mode

Enable detailed logging by checking the server console for API request/response details and browser console for frontend errors.

## References

- [MPGS Hosted Checkout Documentation](https://test-mib.mtf.gateway.mastercard.com/api/documentation/integrationGuidelines/hostedCheckout/implementingTheHostedPaymentPage.html?locale=en_US)
- [MPGS API Reference](https://test-mib.mtf.gateway.mastercard.com/api/documentation/apiDocumentation/checkout/version/latest/api.html)
- [MPGS Checkout SDK](https://test-mib.mtf.gateway.mastercard.com/static/checkout/checkout.min.js) 