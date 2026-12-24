export type CurrentUser = {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    collegeId: number | null;
};

export type CollegeDeveloper = {
    id: string;
    name: string | null;
    image: string | null;
};