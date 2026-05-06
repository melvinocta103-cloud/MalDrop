"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkipTransform = exports.SKIP_TRANSFORM_KEY = exports.Public = exports.IS_PUBLIC_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.IS_PUBLIC_KEY = 'isPublic';
const Public = () => (0, common_1.SetMetadata)(exports.IS_PUBLIC_KEY, true);
exports.Public = Public;
exports.SKIP_TRANSFORM_KEY = 'skipTransform';
const SkipTransform = () => (0, common_1.SetMetadata)(exports.SKIP_TRANSFORM_KEY, true);
exports.SkipTransform = SkipTransform;
//# sourceMappingURL=public.decorator.js.map