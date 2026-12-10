// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      loginAs(email: string, password?: string): Chainable<void>
    }
  }
}

Cypress.Commands.add('loginAs', (email, password = 'Password123!') => {
  cy.request({
    method: 'POST',
    url: 'https://pixel-palette-backend.onrender.com/api/auth/login', // Actualizado para apuntar al backend correcto
    body: {
      email,
      password
    }
  }).then((response) => {
    // Inyectar el token en el local storage
    window.localStorage.setItem('accessToken', response.body.data.accessToken)
    if (response.body.data.refreshToken) {
      window.localStorage.setItem('refreshToken', response.body.data.refreshToken)
    }
  })
})

export {}
