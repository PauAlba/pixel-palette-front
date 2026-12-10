describe('Gestión de Sesión y Manejo de Errores Críticos', () => {
  beforeEach(() => {
    // Dar tiempo a la hidratación
    cy.wait(1000)
  })

  it('debería permitir cerrar sesión correctamente (gestión de sesión)', () => {
    // Simulamos que el usuario está logueado inyectando los tokens
    cy.loginAs('test@example.com', 'Password123!')
    
    // Interceptamos peticiones necesarias
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: { data: { id: 'user-1', username: 'testuser', email: 'test@example.com' } }
    })

    // Ir al perfil donde está el botón de logout
    cy.visit('/profile')

    // Verificar que existe el botón de cerrar sesión
    // Nota: TanStack Start y Tailwind, buscaremos el botón por texto si no tiene testid
    cy.contains('logout').click()

    // Después de cerrar sesión, el token debe desaparecer y redirigir al home o auth
    cy.window().then((win) => {
      expect(win.localStorage.getItem('accessToken')).to.be.null
    })
    
    // Verificamos que volvió a una página pública (o al login)
    cy.url().should('not.include', '/profile')
  })

  it('debería mostrar un mensaje amigable cuando el servidor falla (Error Crítico 500)', () => {
    // Simulamos un error del servidor (Cae la base de datos o error interno)
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 500,
      body: { error: { message: 'Internal Server Error - Database connection lost' } }
    }).as('serverError')

    cy.visit('/auth')
    
    cy.get('input[type="email"]').type('test@example.com')
    cy.get('input[type="password"]').type('Password123!')
    
    // El frontend por defecto inicia en modo Login
    cy.get('[data-testid="login-submit"]').click()

    cy.wait('@serverError')

    // El frontend debería capturar el error y mostrarlo en la UI mediante sonner (toast) o en el form
    cy.get('body').should('contain', 'Internal Server Error')
  })
})
