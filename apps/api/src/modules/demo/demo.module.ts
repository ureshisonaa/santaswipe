import { Module } from "@nestjs/common";
import { ExchangesModule } from "../exchanges/exchanges.module";
import { GroupsModule } from "../groups/groups.module";
import { DemoController } from "./demo.controller";
import { DemoService } from "./demo.service";

@Module({
  imports: [GroupsModule, ExchangesModule],
  controllers: [DemoController],
  providers: [DemoService],
})
export class DemoModule {}
