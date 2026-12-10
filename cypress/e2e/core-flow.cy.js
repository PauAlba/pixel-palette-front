describe('Core Business Flow', () => {
  beforeEach(() => {
    // Usar el custom command para saltarse el UI del login (Punto de la rúbrica)
    cy.intercept('POST', '**/api/auth/login', {
      statusCode: 200,
      body: { data: { accessToken: 'fake-jwt', refreshToken: 'fake-refresh' } }
    }).as('loginApi')

    cy.loginAs('test@example.com', 'Password123!')

    // Interceptar llamadas iniciales comunes
    cy.intercept('GET', '**/api/auth/me', {
      statusCode: 200,
      body: { data: { id: 'user-1', username: 'testuser', email: 'test@example.com' } }
    })
    
    cy.intercept('GET', '**/api/posts*', {
      statusCode: 200,
      body: { data: [] } // Inicialmente vacío
    }).as('getPosts')

    cy.visit('/')
    // No esperamos @getPosts aquí porque en TanStack Start SSR la petición la hace el servidor, no el navegador.
  })

  it('debería permitir crear un nuevo post de texto', () => {
    // Ir a la ruta de nuevo post
    cy.get('a[href="/post/new"]').click()
    cy.url().should('include', '/post/new')

    cy.intercept('POST', '**/api/posts', {
      statusCode: 201,
      body: { data: { id: 'post-1', title: 'Mi primer post', content: 'Contenido E2E' } }
    }).as('createPost')

    // Llenar formulario (asegurarse de que existan data-testids)
    cy.get('[data-testid="post-title-input"]').type('Mi primer post E2E')
    cy.get('[data-testid="post-content-textarea"]').type('Este es el contenido de prueba')
    cy.get('[data-testid="post-submit-btn"]').click()

    cy.wait('@createPost')
    // Verificar que redirigió o mostró mensaje de éxito
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('debería mostrar posts en el feed', () => {
    // Interceptar para que devuelva un post
    cy.intercept('GET', '**/api/posts*', {
      statusCode: 200,
      body: { 
        data: [{ 
          id: 'post-1', 
          title: 'Post Mockeado', 
          content: 'Contenido mock', 
          author_id: 'user-2', 
          profiles: { username: 'otro_user', display_name: 'Otro' },
          post_type: 'text',
          likes: [{ user_id: 'user-1' }],
          _count: { likes: 1, comments: 0 }
        }] 
      }
    }).as('getPostsWithData')

    cy.visit('/')
    // No esperamos la petición interceptada por SSR

    // Verificar que la UI muestra la tarjeta
    cy.get('[data-testid="post-card"]').should('exist')
    cy.get('[data-testid="post-card"]').should('contain', 'Post Mockeado')
  })
})
