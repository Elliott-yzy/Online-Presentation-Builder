In LandingPage.test.jsx, I tested the LandingPage.jsx component with the following cases:
1. Check if the main title "Make better presentations," the subtitle "Create exceptional slide decks with ease!" and "Welcome to Presto" are successfully rendered.
2. Verify the "Login" and "Register" buttons and whether they correctly link to '/login' and '/register'.
3. Check if the page is divided into a left and right layout.

In Login.test.jsx, I tested the Login.jsx component with the following cases:
1. Test whether the title, subtitle, email and password inputs, and submit button are rendered.
2. Verify that when the user enters their email address and password, the input boxes update.
3. Display an error message when login fails.
4. Redirect to the dashboard upon successful login.

In Dashboard.test.jsx, I tested the Dashboard.jsx component with the following cases:
1. A modal for creating a new presentation appears after clicking the "Create new Presentation" button.
2. An error message modal appears if the new presentation name is empty when creating a new presentation.
3. The logout functionality: after clicking the "Logout" button, the token is removed from localStorage, and the user is redirected to the login page.