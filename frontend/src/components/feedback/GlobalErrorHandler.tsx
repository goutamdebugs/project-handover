import { Toast } from "primereact/toast";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setError, type IErrorState } from "../../redux/slice/errorSlice";

export const GlobalErrorHandler = () => {
    const toast = useRef<Toast>(null);
    const dispatch = useDispatch();
    const error: IErrorState = useSelector((state: any) => state.error);

    useEffect(() => {
        if (error.isError && error.errorMessage) {
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: error.errorMessage,
                life: 4000,
            });
            dispatch(setError({ isError: false, errorMessage: "" }));
        }
    }, [error.isError, error.errorMessage, dispatch]);


    return <Toast ref={toast} position="top-right" className="custom-toast" />;
};