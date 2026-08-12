/**
 * Masque le mot de passe d'une URI de connexion avant affichage dans les logs.
 *
 * Le nom d'utilisateur, l'hote et la base sont conserves : ils sont utiles au
 * diagnostic et ne sont pas des secrets. Le mot de passe et la query string
 * (qui peut porter des jetons) sont retires.
 *
 *   mongodb+srv://user:s3cret@cluster0.mongodb.net/bloomworks?retryWrites=true
 *   -> mongodb+srv://user:***@cluster0.mongodb.net/bloomworks
 *
 * On decoupe sur le DERNIER '@' : un mot de passe non encode contenant '@'
 * (techniquement invalide, mais frequent dans un .env) resterait sinon
 * partiellement visible.
 */
export function redactUri(uri = '') {
  const withoutQuery = String(uri).split('?')[0];
  const schemeEnd = withoutQuery.indexOf('//');
  const at = withoutQuery.lastIndexOf('@');
  if (schemeEnd === -1 || at === -1 || at < schemeEnd) return withoutQuery;

  const authorityStart = schemeEnd + 2;
  const credentials = withoutQuery.slice(authorityStart, at);
  // Pas de ':' => pas de mot de passe, rien a masquer.
  if (!credentials.includes(':')) return withoutQuery;

  const user = credentials.slice(0, credentials.indexOf(':'));
  return `${withoutQuery.slice(0, authorityStart)}${user}:***${withoutQuery.slice(at)}`;
}
