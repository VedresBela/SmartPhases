# AI Developer Instructions

## Bug Fixing Rules (IMPORTANT)
When the user asks you to fix open bugs or you use the "AI Fejlesztőnek" flow:
1. Always fix the bugs in the application source code first.
2. DO NOT try to deploy `firestore.rules` modifications or execute node scripts to manually resolve tickets in the Firestore database.
3. Instead, append the generated/fixed `bug ID` to the array located in `/src/constants/fixedBugs.json`. 
4. The system is built to automatically read `/src/constants/fixedBugs.json` upon web app initialization and resolve those tickets automatically in Firestore.

Example format for `/src/constants/fixedBugs.json`:
`["id_1", "id_2"]`
