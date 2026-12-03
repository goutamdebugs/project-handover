import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Route,
  Security,
  Tags,
  Path,
  Body,
  SuccessResponse,
} from "tsoa";
import { ResponseDto } from "../../dtos/common/ResponseDto";
import { CreateChecklistNameDto } from "../../dtos/handover-checklist/CreateChecklistName.dto";
import { UpdateChecklistNameDto } from "../../dtos/handover-checklist/UpdateChecklistName.dto";
import { ChecklistNameResponseDto } from "../../dtos/handover-checklist/ChecklistNameResponse.dto";
import CheckListNameService from "../../services/handover/ChecklistName.service";

@Route("checklist-names")
@Tags("Checklist Names Master")
export class ChecklistNameController extends Controller {
  /**
   * 1. Get all checklist categories
   */
  @Security("jwt")
  @Get("/")
  @SuccessResponse(200, "Categories fetched successfully")
  public async getAllCategories(): Promise<ResponseDto<ChecklistNameResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      CheckListNameService.getAllCategories()
    );
  }

  /**
   * 2. Create a new checklist category
   */
  @Security("jwt")
  @Post("/")
  @SuccessResponse(201, "Category created successfully")
  public async createCategory(
    @Body() payload: CreateChecklistNameDto
  ): Promise<ResponseDto<ChecklistNameResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      CheckListNameService.createCategory(payload)
    );
  }

  /**
   * 3. Bulk create checklist categories
   */
  @Security("jwt")
  @Post("/bulk")
  @SuccessResponse(201, "Categories created successfully")
  public async bulkCreateCategories(
    @Body() payload: CreateChecklistNameDto[]
  ): Promise<ResponseDto<ChecklistNameResponseDto[] | null>> {
    return ResponseDto.ReturnResult(() =>
      CheckListNameService.bulkCreateCategories(payload)
    );
  }

  /**
   * 4. Update a checklist category
   */
  @Security("jwt")
  @Put("{id}")
  @SuccessResponse(200, "Category updated successfully")
  public async updateCategory(
    @Path() id: number,
    @Body() payload: UpdateChecklistNameDto
  ): Promise<ResponseDto<ChecklistNameResponseDto | null>> {
    return ResponseDto.ReturnResult(() =>
      CheckListNameService.updateCategory(id, payload)
    );
  }

  /**
   * 5. Delete a checklist category
   */
  @Security("jwt")
  @Delete("{id}")
  @SuccessResponse(200, "Category deleted successfully")
  public async deleteCategory(
    @Path() id: number
  ): Promise<ResponseDto<boolean | null>> {
    return ResponseDto.ReturnResult(async () => {
      await CheckListNameService.deleteCategory(id);
      return true;
    });
  }
}

export default ChecklistNameController;