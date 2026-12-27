export type CurrentUser = {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    collegeId: number | null;
    role : string | null;
    visibility : string | null;
    linkedinUrl : string | null
};

export type CollegeDeveloper = {
    id: string;
    name: string | null;
    image: string | null;
    role : string
};