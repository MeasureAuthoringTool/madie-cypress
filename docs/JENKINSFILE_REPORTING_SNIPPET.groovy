// Add this to the pipeline-level `post { always { ... } }` block. The reporter
// reads artifacts/staged-ci from staged selections and never fails the build
// when an artifact is absent or partial. It writes CSV, JSON, Markdown, and
// browser-ready HTML summaries into ci-artifacts/.
script {
  try {
    sh 'npm run report:ci'
  } catch (e) {
    echo "CI report generation did not complete: ${e}"
  }
}
archiveArtifacts artifacts: 'ci-artifacts/*', allowEmptyArchive: true, onlyIfSuccessful: false
