interface Props {
    customStyle?: string
}

function LoadingSpinner(props: Props) {
    return (
        <div className={props.customStyle !== undefined ? props.customStyle : "flex h-full"}>
            <img src="/spinner.png" className="animate-spin h-10 w-auto m-auto" />
        </div>
    );
}

export default LoadingSpinner;