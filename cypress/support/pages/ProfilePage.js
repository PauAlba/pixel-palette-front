class ProfilePage {
  visit() {
    cy.visit('/profile');
  }

  clickEditPage() {
    cy.get('[data-cy="edit-page-btn"]').click();
  }

  fillBio(bioText) {
    cy.get('[data-cy="bio-input"]').clear().type(bioText);
  }

  fillDisplayName(name) {
    cy.get('[data-cy="display-name-input"]').clear().type(name);
  }

  changeBackgroundColor(colorHex) {
    cy.get('[data-cy="bg-color-input"]').invoke('val', colorHex).trigger('change');
  }

  saveChanges() {
    cy.get('[data-cy="save-profile-btn"]').click();
  }

  verifySuccessMessage() {
    cy.get('body').should('contain', 'profile saved');
  }
}

export const profilePage = new ProfilePage();
