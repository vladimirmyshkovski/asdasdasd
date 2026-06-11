import { Injectable, Inject } from "@nestjs/common";
import { PostHog } from "posthog-node";
import { POSTHOG_TOKEN } from "./posthog.constants";

@Injectable()
export class PostHogService {
  constructor(@Inject(POSTHOG_TOKEN) private readonly client: PostHog) {}

  getClient(): PostHog {
    return this.client;
  }
}
