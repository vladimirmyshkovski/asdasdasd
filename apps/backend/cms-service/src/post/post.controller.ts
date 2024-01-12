import { Controller } from '@nestjs/common';
import {
  CreatePostRequest,
  CreatePostResponse,
  PostServiceController,
  PostServiceControllerMethods,
} from './post.pb';
import { PostService } from './post.service';

@Controller()
@PostServiceControllerMethods()
export class PostController implements PostServiceController {
  constructor(private readonly postService: PostService) {}

  async createPost(request: CreatePostRequest): Promise<CreatePostResponse> {
    return await this.postService.createPost(request);
  }
}
