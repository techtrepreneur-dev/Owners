"use server"
import { cookies } from 'next/headers';
import { Property } from "../types/prismaTypes";
import { revalidatePath } from "next/cache";
import { deleteUploadedMediaAction } from "./media";

export type UpdatePropertyReturn = {
    success: boolean;
    error: string | null;
};

export const updatePropertyData = async (
    id: number,
    formData
): Promise<UpdatePropertyReturn> => {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('session-token');
        const res = await fetch(`${process.env.API_BASE_URL}/properties/${id}`, {
            method: "PUT",
            headers: {
                'Authorization': `Bearer ${token?.value}`,
                'Content-Type': 'application/json',

            },
            body: JSON.stringify(formData)
        });

        const resData: Promise<{ success: boolean, data: Property, error: string | null }> = res.json();
        const data = await resData;

        if (!data.success) {
            return { success: false, error: data.error };
        }

        revalidatePath(`/managers/properties/${id}`, 'page');
        revalidatePath('/managers/properties', 'page');
        return { success: true, error: null };
    } catch (error) {
        console.log(error);
        return { success: false, error: "Something went wrong, try again" };
    }
};

export type DeleteMediaReturn = {
    success: boolean;
    error: string | null;
};

export const deleteMediaAction = async (
    _prevState: unknown,
    payload: { id: number; key: string; mediaList: any[] }
): Promise<DeleteMediaReturn> => {
    const { id, key, mediaList } = payload;

    try {
        // 1. Delete from R2
        const result = await deleteUploadedMediaAction([key]);

        if (!result.ok) {
            return { success: false, error: result.error ?? "Failed to delete media" };
        }

        // 2. Remove the deleted media from the array list
        const updatedMedia = mediaList?.filter((item: any) => item.key !== key) ?? [];

        // 3. Send the updated media list to the database
        const cookieStore = await cookies();
        const token = cookieStore.get('session-token');

        const res = await fetch(`${process.env.API_BASE_URL}/properties/${id}/image-update`, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token?.value}`
            },
            body: JSON.stringify(updatedMedia)
        });

        const resData: { success: boolean; error: string | null } = await res.json();

        if (!resData.success) {
            return { success: false, error: resData.error ?? "Failed to update media in database" };
        }

        // 4. Revalidate paths
        revalidatePath(`/managers/properties/${id}`, 'page');
        revalidatePath('/managers/properties', 'page');

        return { success: true, error: null };
    } catch (error) {
        console.log(error);
        return { success: false, error: "Something went wrong, try again" };
    }
};
