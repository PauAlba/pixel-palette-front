describe('Auth Flow', () => {
  beforeEach(() => {
    cy.visit('/auth')
    // Dar tiempo a la hidratación de React (TanStack Start / SSR)
    cy.wait(1000)
  })

  it('debería mostrar errores de validación si el formulario de registro está incompleto', () => {
    // Cambiar al tab de registro
    cy.get('[data-testid="tab-signup"]').click()
    
    // Esperar a que el formulario cambie a modo signup
    cy.get('[data-testid="signup-submit"]').should('be.visible')
    
    // Enviar el formulario vacío (validaciones nativas de HTML5)
    // Para testear validación de HTML5 (required), el navegador bloquea el submit, 
    // Cypress no detecta el mensaje nativo fácilmente si usamos .click().
    // Pero si queremos testear la UI podemos intentar:
    cy.get('form').then(($form) => {
      // Forzamos el submit para ver si la validación falla
      $form[0].checkValidity()
      expect($form[0].checkValidity()).to.be.false
    })
  })

  it('debería permitir iniciar sesión con credenciales válidas', () => {
    // El modo por defecto es login, así que no necesitamos cambiar de tab.
    
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: {
        data: {
          accessToken: 'fake-jwt-token',
          refreshToken: 'fake-refresh-token'
        }
      }
    }).as('loginRequest')

    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: {
        data: {
          id: 'user-1',
          username: 'testuser',
          email: 'test@example.com'
        }
      }
    }).as('meRequest')

    cy.get('input[type="email"]').type('test@example.com')
    cy.get('input[type="password"]').type('Password123!')
    cy.get('[data-testid="login-submit"]').click()

    cy.wait('@loginRequest')
    cy.wait('@meRequest')
    
    cy.url().should('eq', Cypress.config().baseUrl + '/profile')
  })

  it('debería mostrar error con credenciales inválidas', () => {
    // El modo por defecto es login, no necesitamos cambiar de tab.

    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 401,
      body: {
        error: { message: 'Invalid credentials' }
      }
    }).as('loginFail')

    cy.get('input[type="email"]').type('wrong@example.com')
    cy.get('input[type="password"]').type('wrongpass')
    cy.get('[data-testid="login-submit"]').click()

    cy.wait('@loginFail')
    cy.get('body').should('contain', 'Invalid credentials')
  })
})
