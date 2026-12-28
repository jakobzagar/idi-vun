import type { UpdateProfileInput } from "@idi-vun/shared";
import type { Request, Response } from "express";
import type {
    SearchUsersQuery,
    UpdateRoleInput,
    UserIdParams,
} from "../schemas/user_schema.js";
import {
    deleteUser,
    getUserProfile,
    searchUsers,
    updateUserAvatar,
    updateUserProfile,
    updateUserRole,
} from "../services/user_service.js";
import { clearRefreshCookie } from "./auth_controller.js";
import {
    sendInvalidImage,
    sendMissingImage,
    sendUnauthorized,
    sendUnsupportedImageType,
} from "./error_responses.js";

export async function getUsers(
    request: Request<Request["params"], unknown, unknown, SearchUsersQuery>,
    response: Response,
) {
    response.json(await searchUsers(request.query));
}

export async function getProfile(request: Request<UserIdParams>, response: Response) {
    const profile = await getUserProfile(request.params.id);

    if (!profile) {
        sendUserNotFound(response);
        return;
    }

    response.json(profile);
}

export async function patchProfile(
    request: Request<Request["params"], unknown, UpdateProfileInput>,
    response: Response,
) {
    const result = request.userId
        ? await updateUserProfile(request.userId, request.body)
        : "user_not_found";

    // token je lahko še veljaven, čeprav je račun že izbrisan
    if (result === "user_not_found") {
        sendUnauthorized(response);
        return;
    }

    if (result === "username_taken") {
        response.status(409).json({ error: { message: "Uporabniško ime je zasedeno" } });
        return;
    }

    response.json(result);
}

export async function postAvatar(request: Request, response: Response) {
    if (!request.userId) {
        sendUnauthorized(response);
        return;
    }

    if (!request.file) {
        sendMissingImage(response);
        return;
    }

    const result = await updateUserAvatar(request.userId, request.file.buffer);

    if (result === "unsupported_type") {
        sendUnsupportedImageType(response);
        return;
    }

    if (result === "invalid_image") {
        sendInvalidImage(response);
        return;
    }

    // račun je bil izbrisan med nalaganjem
    if (result === "user_not_found") {
        sendUnauthorized(response);
        return;
    }

    response.json(result);
}

export async function removeAccount(request: Request, response: Response) {
    if (!request.userId || !(await deleteUser(request.userId))) {
        sendUnauthorized(response);
        return;
    }

    clearRefreshCookie(response);
    response.status(204).end();
}

export async function updateRole(
    request: Request<UserIdParams, unknown, UpdateRoleInput>,
    response: Response,
) {
    // admin si ne more odvzeti vloge, sicer bi lahko ostali brez admina
    if (request.params.id === request.userId) {
        response.status(403).json({ error: { message: "Svoje vloge ne moreš spremeniti" } });
        return;
    }

    const user = await updateUserRole(request.params.id, request.body.role);

    if (!user) {
        sendUserNotFound(response);
        return;
    }

    response.json(user);
}

function sendUserNotFound(response: Response) {
    response.status(404).json({ error: { message: "Uporabnik ne obstaja" } });
}
