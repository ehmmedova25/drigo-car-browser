export const initialAuthState = { user: null };

export function authReducer(state, action) {
  switch (action.type) {
    case 'SIGN_IN':
      return { user: action.user };
    case 'SIGN_OUT':
      return { user: null };
    default:
      return state;
  }
}
