import { Controller } from '@nestjs/common';
import {
  CustomRoleServiceController,
  CustomRoleServiceControllerMethods,
  CreateCustomRoleRequest,
  CreateCustomRoleResponse,
  GetCustomRoleRequest,
  GetCustomRoleResponse,
  ListCustomRolesByOrgIdRequest,
  ListCustomRolesByOrgIdResponse,
  UpdateCustomRoleRequest,
  UpdateCustomRoleResponse,
  DeleteCustomRoleRequest,
  DeleteCustomRoleResponse,
} from '@kvads/proto/src/target/auth/customrole.pb';
import { RoleService } from './role.service';

@Controller()
@CustomRoleServiceControllerMethods()
export class RoleController implements CustomRoleServiceController {
  constructor(private readonly roleService: RoleService) {}

  async createCustomRole(
    request: CreateCustomRoleRequest,
  ): Promise<CreateCustomRoleResponse> {
    return this.roleService.createCustomRole(request);
  }

  async getCustomRole(
    request: GetCustomRoleRequest,
  ): Promise<GetCustomRoleResponse> {
    return this.roleService.getCustomRole(request);
  }

  async listCustomRolesByOrgId(
    request: ListCustomRolesByOrgIdRequest,
  ): Promise<ListCustomRolesByOrgIdResponse> {
    return this.roleService.listCustomRolesByOrgId(request);
  }

  async updateCustomRole(
    request: UpdateCustomRoleRequest,
  ): Promise<UpdateCustomRoleResponse> {
    return this.roleService.updateCustomRole(request);
  }

  async deleteCustomRole(
    request: DeleteCustomRoleRequest,
  ): Promise<DeleteCustomRoleResponse> {
    return this.roleService.deleteCustomRole(request);
  }
}
