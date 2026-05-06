import { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { JwtPayload } from './decorators/current-user.decorator';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
        isNewUser: boolean;
    }>;
    verifyOtp(dto: VerifyOtpDto, res: Response): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            phone: string;
            role: string;
        };
        isNewUser: boolean;
    }>;
    refresh(req: Request, res: Response): Promise<{
        accessToken: string;
    }>;
    logout(user: JwtPayload, res: Response): Promise<{
        message: string;
    }>;
}
