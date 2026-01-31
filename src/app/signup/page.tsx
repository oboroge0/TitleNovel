import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <div className="max-w-sm mx-auto pt-4">
      <h1 className="page-title mb-4 text-center">新規登録</h1>
      <div className="card">
        <AuthForm mode="signup" />
        <p className="mt-4 pt-4 border-t border-gray-100 text-center text-sm text-gray-500">
          すでにアカウントをお持ちの方は{" "}
          <Link href="/login" className="link">
            ログイン
          </Link>
        </p>
      </div>
    </div>
  );
}
