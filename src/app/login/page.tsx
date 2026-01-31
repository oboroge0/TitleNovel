import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <div className="max-w-sm mx-auto pt-4">
      <h1 className="page-title mb-4 text-center">ログイン</h1>
      <div className="card">
        <AuthForm mode="login" />
        <p className="mt-4 pt-4 border-t border-gray-100 text-center text-sm text-gray-500">
          アカウントをお持ちでない方は{" "}
          <Link href="/signup" className="link">
            新規登録
          </Link>
        </p>
      </div>
    </div>
  );
}
