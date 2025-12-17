import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

@Injectable()
export class AccessTokenInterceptor implements NestInterceptor {
  constructor() {}
  async intercept(context: ExecutionContext, handler: CallHandler) {
    let reqToken = context
      .switchToHttp()
      .getRequest()
      .headers.authorization.split('Bearer ')[1];

    return handler.handle();
  }
}
