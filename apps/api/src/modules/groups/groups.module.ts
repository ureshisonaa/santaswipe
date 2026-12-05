import { Module } from "@nestjs/common";
import { GroupsPort } from "../../contracts/ports";
import { IdentityModule } from "../identity/identity.module";
import { ProfilesModule } from "../profiles/profiles.module";
import { GroupsDirectory } from "./groups-directory.service";
import { GroupsController } from "./groups.controller";
import { GroupsService } from "./groups.service";
import { InvitesService } from "./invites.service";
import { JoinRequestsController } from "./join-requests.controller";
import { JoinRequestsService } from "./join-requests.service";
import { WishlistService } from "./wishlist.service";

@Module({
  imports: [IdentityModule, ProfilesModule],
  controllers: [GroupsController, JoinRequestsController],
  providers: [
    GroupsService,
    InvitesService,
    WishlistService,
    JoinRequestsService,
    GroupsDirectory,
    { provide: GroupsPort, useExisting: GroupsService },
  ],
  exports: [GroupsPort, GroupsService, WishlistService, JoinRequestsService, GroupsDirectory],
})
export class GroupsModule {}
