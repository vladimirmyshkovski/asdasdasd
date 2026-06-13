import { ApiProperty } from "@nestjs/swagger";
import { IsUUID } from "class-validator";

export class PostDto {
  @ApiProperty({
    example: "487cba72-7e5a-11ed-846e-032c05ae1619",
    description: "Post ID (UUID4)",
    format: "string",
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}
