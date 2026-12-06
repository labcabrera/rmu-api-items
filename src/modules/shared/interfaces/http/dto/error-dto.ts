import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ description: 'The body of every error response.' })
export class ErrorDto {
  @ApiProperty({ description: 'HTTP status code', example: 404 })
  statusCode: number;

  @ApiProperty({ description: 'Error class', example: 'NotFoundError' })
  error: string;

  @ApiProperty({
    description:
      'Stable error code for clients: not-found, forbidden, validation, bad-request, conflict, version-conflict, duplicate-key...',
    example: 'not-found',
  })
  code: string;

  @ApiProperty({
    description: 'Error message; a list of messages for request validation errors',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Item dagger not found',
  })
  message: string | string[];

  @ApiProperty({ description: 'When the error happened, as an ISO 8601 date', example: '2023-01-01T00:00:00Z' })
  timestamp: string;

  @ApiProperty({ description: 'Request path, without the query string', example: '/v1/items/dagger' })
  path: string;
}
