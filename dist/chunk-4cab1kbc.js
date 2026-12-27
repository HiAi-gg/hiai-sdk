// src/contracts/auth.ts
import { z as z2 } from "zod";
var RecognizedRoles2 = [
  "viewer",
  "editor",
  "admin",
  "user",
  "guest",
  "super_admin"
];
var JwtRoleSchema2 = z2.enum(RecognizedRoles2);
var NumericJwtSubject = /^\d+$/;
var JwtPayloadSchema2 = z2.object({
  sub: z2.string().trim().min(1),
  email: z2.string().email(),
  role: JwtRoleSchema2,
  iat: z2.number().int().positive(),
  exp: z2.number().int().positive()
}).strict();
function isRecognizedRole2(role) {
  return typeof role === "string" && RecognizedRoles2.includes(role);
}
function isNumericJwtSub2(sub) {
  return NumericJwtSubject.test(sub.trim());
}

export { z2, RecognizedRoles2, JwtRoleSchema2, JwtPayloadSchema2, isRecognizedRole2, isNumericJwtSub2 };

//# debugId=D50095450C631A8464756E2164756E21
//# sourceMappingURL=chunk-4cab1kbc.js.map
