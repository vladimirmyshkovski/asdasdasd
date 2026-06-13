import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import { getAllActivePlans, getBillingPlanById } from '@edgeql/queries';

/**
 * PlanDatabaseProvider — uses pre-compiled edgeql queries from dbqueries/plan/*.edgeql.
 * Thin wrapper executing pre-compiled query functions with the gel client.
 */
@Injectable()
export class PlanDatabaseProvider {
  private readonly client;

  constructor(private readonly gel: GelService) {
    this.client = this.gel.client;
  }

  getBillingPlanById(id: string) {
    return getBillingPlanById(this.client, { id });
  }

  getAllActivePlans() {
    return getAllActivePlans(this.client);
  }
}
