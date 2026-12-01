1)Donner dans l'ordre tous les middelwares traverser par une requete vers post vers api/post/registre depuis app.ts jusqu'a controller

Reponse : request-id.ts
          pino
          registerLimiter (=> rate-limit.ts)
          validateBody(=>registerSchema.ts),

2)Expliquer pourquoi authenticate n'est pas executer

Parce que authenticate  ne fait pas partie de registre mais plutôt à login son role est de vérifier si URL du client correspond à celui du token demander

3) {
      "name":    "awa ndiaye    ",
      "email": "AWA@EXEMPLE.COM",
      "password": "passer1234",
      "password_confirmation": "passer1234",
      "role": "admin"

   }

   Pour cette requete donner les valeur reçues par authService.register

   les valeurs reçues :
    name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      role: 'learner',

      {
  "name": "Awa Ndiaye",
  "email": "awa@example.com",
  "password": "Secret123!",
  "password_confirmation": "Secret123!"
}


Expliquer ce qui arrive au champ role et pourquoi 

Parce que  pour la creation de compte c'est a dire à l'insciption le champ role est controler par (zod) seule les admin et teacher peuvent y integrer de ce faite les propriétes pour 

5) Citer les 4 tables normalement alimenter par une inscription reussir


Users
refresh-token
one-time-tokens
auth-audit-events

[refreshTokens, oneTimeTokens, auditEvents] sont cryptés

Pourquoi findbyemail ne suffit pas pour garantir unithités de email quel autre protection existe et quedl erreur peut elle produire

findbyemail ne suffit pas parce qu'il effectue seulement une lecture avant l'écriture et  parce que deux requetes peuvent executer findBymail et retrouve avec le même mail
La véritable garantie d'unicité repose sur l'index UNIQUE au niveau de la base de données MySQL



Apres une inscription reussit le terminal doit afficher un log structure contenant :
_L'identifiant du compte 
_Le nom du compte
_Le message nouveau compte creer 

Contrainte:
_Aucun log si l'inscription echoue
_Aucun mot de pass email ou jeton dans ce log
_Utiliser le logger du projet pas de consol.log

logger.info({ userId: user.id, name: user.name }, 'Nouveau compte créé')


La répone 201 created doit contenir Location : /api/users/{id-nouvelle-utilisateur}


toutes les reponse creer par sendSuccess () doivent inclure l'identifiant déja placer dans l'entête x-request-id:
{
    "success":"true", 
    "data":{}, 
    "request_id": "id"
}    
