// Rôles supportés par l'API (voir server/src/types/index.js : ROLES).
export const ROLES = {
  ADMIN: 'admin',
  DESIGNER: 'designer',
};

export const ROLE_LABELS = {
  admin: 'Administrateur',
  designer: 'Designer',
};

/**
 * Page d'accueil d'un rôle : destination après connexion, et destination de
 * repli quand un utilisateur ouvre une section qui ne lui est pas destinée.
 *
 * L'espace designer (/designer) n'existe pas encore ; les designers sont
 * renvoyés vers le site public en attendant sa création.
 */
export function homeForRole(role) {
  if (role === ROLES.ADMIN) return '/admin';
  return '/';
}
