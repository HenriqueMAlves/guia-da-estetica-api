import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Id of the logged-in user. It comes from the validated token, never from client input. */
export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string =>
    context.switchToHttp().getRequest<{ user: { id: string } }>().user.id,
);
