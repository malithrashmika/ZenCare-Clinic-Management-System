export const userCreated = (user) => `
<div style="font-family: sans-serif; padding: 20px;">
  <h2>Welcome to ZenCare, ${String(user.name || "").replace(/</g,"&lt;")}!</h2>
  <p>Your account has been created successfully.</p>
  <p>Email: ${String(user.email || "").replace(/</g,"&lt;")}</p>
  <p>Role: ${String(user.role || "").replace(/</g,"&lt;")}</p>
</div>
`;
