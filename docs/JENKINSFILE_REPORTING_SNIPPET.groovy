// Add this to the pipeline-level `post { always { ... } }` block. The reporter
// reads artifacts/staged-ci from test:staged:full and never fails the build
// when an artifact is absent or partial.
script {
  try {
    sh 'npm run report:ci'
  } catch (e) {
    echo "CI report generation did not complete: ${e}"
  }
}
archiveArtifacts artifacts: 'ci-artifacts/*', allowEmptyArchive: true, onlyIfSuccessful: false
